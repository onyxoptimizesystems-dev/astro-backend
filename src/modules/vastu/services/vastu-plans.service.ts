import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { vastuConfig, VastuConfig } from '../../../config/vastu.config';
import { PresignedUpload, StorageService } from '../../../shared/storage/storage.service';
import { FLOOR_LABELS } from '../constants';
import { ALLOWED_CONTENT_TYPES, CreateVastuPlanDto, PlanModelDto } from '../dto';
import { normalizePlanModel } from '../engine/plan-model.validator';
import { PlanFileType, PlanStatus, VastuPlan } from '../entities/vastu-plan.entity';
import { PlanModel } from '../interfaces/plan-model.interface';
import { VastuParsingService } from './vastu-parsing.service';
import { VastuProjectsService } from './vastu-projects.service';

@Injectable()
export class VastuPlansService {
  private readonly logger = new Logger(VastuPlansService.name);

  constructor(
    @InjectRepository(VastuPlan) private readonly plans: Repository<VastuPlan>,
    private readonly projectsService: VastuProjectsService,
    private readonly storage: StorageService,
    private readonly parsing: VastuParsingService,
    @Inject(vastuConfig.KEY) private readonly config: VastuConfig,
  ) {}

  /**
   * Creates a plan. With a file: returns a signed S3 URL the app uploads to
   * directly. Without a file: the plan starts as a manual model draft.
   */
  async create(
    user: AuthUser,
    projectId: string,
    dto: CreateVastuPlanDto,
  ): Promise<{ plan: VastuPlan; upload: PresignedUpload | null }> {
    const project = await this.projectsService.findAccessible(user, projectId);
    const floorNumber = dto.floorNumber ?? 0;
    const floorLabel = dto.floorLabel?.trim() || FLOOR_LABELS[floorNumber];
    if (await this.plans.exists({ where: { projectId: project.id, floorNumber } })) {
      throw new ConflictException(`${floorLabel} already has a plan. Open it to make changes.`);
    }

    if (!dto.fileType) {
      const plan = await this.plans.save(
        this.plans.create({
          projectId: project.id,
          floorLabel,
          floorNumber,
          status: PlanStatus.MODEL_DRAFT,
        }),
      );
      return { plan, upload: null };
    }

    const contentType = dto.contentType!.toLowerCase();
    if (!ALLOWED_CONTENT_TYPES[dto.fileType].includes(contentType)) {
      throw new BadRequestException(
        `contentType ${contentType} is not allowed for ${dto.fileType}. Allowed: ${ALLOWED_CONTENT_TYPES[dto.fileType].join(', ')}`,
      );
    }

    const planId = randomUUID();
    const safeName = dto.fileName!.replace(/[^\w.\-]/g, '_');
    const fileKey = `vastu/${project.userId}/${project.id}/${planId}/${safeName}`;

    let upload: PresignedUpload;
    try {
      upload = await this.storage.createPresignedUpload(fileKey, contentType);
    } catch (err) {
      this.logger.error(`Presign failed: ${(err as Error).message}`);
      throw new ServiceUnavailableException('File storage is not available. Try again later.');
    }

    const plan = await this.plans.save(
      this.plans.create({
        id: planId,
        projectId: project.id,
        floorLabel,
        floorNumber,
        fileType: dto.fileType,
        originalFileName: dto.fileName,
        fileKey,
        status: PlanStatus.AWAITING_UPLOAD,
      }),
    );
    return { plan, upload };
  }

  /** Called by the app after the direct S3 upload succeeds. */
  async markUploaded(user: AuthUser, planId: string): Promise<VastuPlan> {
    const plan = await this.findAccessible(user, planId);
    if (plan.status !== PlanStatus.AWAITING_UPLOAD || !plan.fileKey) {
      throw new ConflictException(`Plan is not awaiting an upload (status: ${plan.status})`);
    }

    const size = await this.storage.getObjectSize(plan.fileKey);
    if (size === null) throw new BadRequestException('File not found in storage — upload it first');
    if (size > this.config.maxUploadBytes) {
      await this.storage.deleteObject(plan.fileKey);
      throw new BadRequestException(`File exceeds ${this.config.maxUploadBytes / 1024 / 1024} MB`);
    }

    plan.fileSizeBytes = String(size);
    plan.status = PlanStatus.UPLOADED;
    const saved = await this.plans.save(plan);

    // Supported files go to the parser service; the rest are drawn by the user
    // on the correction screen.
    if (plan.fileType && this.parsing.canParse(plan.fileType)) {
      return this.parsing.enqueue(saved);
    }
    return saved;
  }

  async findAccessible(user: AuthUser, planId: string): Promise<VastuPlan> {
    const plan = await this.plans.findOne({ where: { id: planId }, relations: { project: true } });
    if (!plan || !plan.project || !this.projectsService.canAccess(user, plan.project.userId)) {
      throw new NotFoundException('Vastu plan not found');
    }
    return plan;
  }

  async getWithFileUrl(
    user: AuthUser,
    planId: string,
  ): Promise<VastuPlan & { fileUrl: string | null }> {
    const plan = await this.findAccessible(user, planId);
    let fileUrl: string | null = null;
    if (plan.fileKey && plan.status !== PlanStatus.AWAITING_UPLOAD) {
      fileUrl = await this.storage.createPresignedDownload(plan.fileKey).catch(() => null);
    }
    return Object.assign(plan, { fileUrl });
  }

  /** Saves the corrected model from the correction screen. Needs re-confirmation. */
  async saveModel(user: AuthUser, planId: string, dto: PlanModelDto): Promise<VastuPlan> {
    const plan = await this.findAccessible(user, planId);
    if (plan.status === PlanStatus.AWAITING_UPLOAD || plan.status === PlanStatus.PARSING) {
      throw new ConflictException(`Cannot edit the model while the plan is ${plan.status}`);
    }
    const model = this.validateModel(dto);
    plan.planModel = model;
    plan.status = PlanStatus.MODEL_DRAFT;
    plan.confirmedAt = null;
    return this.plans.save(plan);
  }

  /** User confirms north, rooms and entrance are correct — analysis can now run. */
  async confirm(user: AuthUser, planId: string): Promise<VastuPlan> {
    const plan = await this.findAccessible(user, planId);
    if (!plan.planModel)
      throw new UnprocessableEntityException('Save the plan model before confirming');
    if (plan.status === PlanStatus.CONFIRMED) return plan;
    plan.status = PlanStatus.CONFIRMED;
    plan.confirmedAt = new Date();
    return this.plans.save(plan);
  }

  async remove(user: AuthUser, planId: string): Promise<void> {
    const plan = await this.findAccessible(user, planId);
    if (plan.fileKey) await this.storage.deleteObject(plan.fileKey);
    await this.plans.remove(plan);
  }

  validateModel(dto: PlanModelDto): PlanModel {
    return normalizePlanModel(dto);
  }

  /** Re-runs the parser on the uploaded file (e.g. after a failure or a parser upgrade). */
  async reparse(user: AuthUser, planId: string, page?: number): Promise<VastuPlan> {
    const plan = await this.findAccessible(user, planId);
    if (!plan.fileKey || !plan.fileType) {
      throw new ConflictException('This plan has no uploaded file to parse');
    }
    if (plan.status === PlanStatus.AWAITING_UPLOAD || plan.status === PlanStatus.PARSING) {
      throw new ConflictException(`Cannot parse while the plan is ${plan.status}`);
    }
    if (!this.parsing.canParse(plan.fileType)) {
      throw new ConflictException(`Automatic parsing is not available for ${plan.fileType} files`);
    }
    if (page && plan.fileType !== PlanFileType.PDF) {
      throw new ConflictException('page can only be chosen for PDF files');
    }
    return this.parsing.enqueue(plan, page);
  }
}
