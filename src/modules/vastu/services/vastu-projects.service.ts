import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { UserRole } from '../../../common/constants';
import { Paginated } from '../../../common/dto';
import { AuthUser } from '../../../common/interfaces/jwt-payload.interface';
import { CreateVastuProjectDto, ListVastuProjectsQueryDto, UpdateVastuProjectDto } from '../dto';
import { VastuProject } from '../entities/vastu-project.entity';

@Injectable()
export class VastuProjectsService {
  constructor(
    @InjectRepository(VastuProject) private readonly projects: Repository<VastuProject>,
  ) {}

  create(user: AuthUser, dto: CreateVastuProjectDto): Promise<VastuProject> {
    return this.projects.save(this.projects.create({ ...dto, userId: user.id }));
  }

  async list(user: AuthUser, query: ListVastuProjectsQueryDto): Promise<Paginated<VastuProject>> {
    const where: FindOptionsWhere<VastuProject> = { userId: user.id };
    if (query.planType) where.planType = query.planType;
    const [items, total] = await this.projects.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: query.skip,
      take: query.limit,
    });
    return new Paginated(items, total, query.page, query.limit);
  }

  /** Owner (or admin/expert) only. Others get 404 so ids are not leaked. */
  async findAccessible(user: AuthUser, id: string, withPlans = false): Promise<VastuProject> {
    const project = await this.projects.findOne({
      where: { id },
      relations: withPlans ? { plans: true } : undefined,
      order: withPlans ? { plans: { floorNumber: 'ASC' } } : undefined,
    });
    if (!project || !this.canAccess(user, project.userId)) {
      throw new NotFoundException('Vastu project not found');
    }
    return project;
  }

  async update(user: AuthUser, id: string, dto: UpdateVastuProjectDto): Promise<VastuProject> {
    const project = await this.findAccessible(user, id);
    Object.assign(project, dto);
    return this.projects.save(project);
  }

  async remove(user: AuthUser, id: string): Promise<void> {
    const project = await this.findAccessible(user, id);
    await this.projects.remove(project);
  }

  canAccess(user: AuthUser, ownerId: string): boolean {
    return user.id === ownerId || user.role === UserRole.ADMIN || user.role === UserRole.EXPERT;
  }
}
