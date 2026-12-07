import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as jsonLogic from 'json-logic-js';
import type { RulesLogic } from 'json-logic-js';
import { FindOptionsWhere, In, Repository } from 'typeorm';
import { AppModuleName } from '../../common/constants';
import { Paginated } from '../../common/dto';
import { EngineRule } from '../../shared/rule-engine/rule-engine.types';
import { CreateRuleDto, ListRulesQueryDto, ReviewRuleDto, UpdateRuleDto } from './dto/rule.dto';
import { Remedy } from './entities/remedy.entity';
import { Rule, RuleStatus } from './entities/rule.entity';

@Injectable()
export class RulesService {
  constructor(
    @InjectRepository(Rule) private readonly rules: Repository<Rule>,
    @InjectRepository(Remedy) private readonly remedies: Repository<Remedy>,
  ) {}

  // ── Engine-facing ───────────────────────────────────────────

  /** Approved rules for a module, in the shape the rule engine consumes. */
  async getEngineRules(module: AppModuleName): Promise<EngineRule[]> {
    const rows = await this.rules.find({ where: { module, status: RuleStatus.APPROVED } });
    return rows.map((r) => ({
      id: r.id,
      code: r.code,
      scope: r.scope,
      condition: r.condition,
      effect: r.effect,
      severity: r.severity,
      weight: r.weight,
      priority: r.priority,
      conflictKey: r.conflictKey,
      resultEn: r.resultEn,
      resultHi: r.resultHi,
      remedyCodes: r.remedyCodes,
      source: r.source,
      version: r.version,
    }));
  }

  async getRemediesByCodes(codes: string[]): Promise<Remedy[]> {
    if (!codes.length) return [];
    return this.remedies.find({
      where: { code: In([...new Set(codes)]), isActive: true },
      order: { sortOrder: 'ASC' },
    });
  }

  // ── Admin / review ──────────────────────────────────────────

  async list(query: ListRulesQueryDto): Promise<Paginated<Rule>> {
    const where: FindOptionsWhere<Rule> = {};
    if (query.module) where.module = query.module;
    if (query.status) where.status = query.status;
    if (query.scope) where.scope = query.scope;
    const [items, total] = await this.rules.findAndCount({
      where,
      order: { code: 'ASC', version: 'DESC' },
      skip: query.skip,
      take: query.limit,
    });
    return new Paginated(items, total, query.page, query.limit);
  }

  async findOne(id: string): Promise<Rule> {
    const rule = await this.rules.findOne({ where: { id } });
    if (!rule) throw new NotFoundException('Rule not found');
    return rule;
  }

  async create(dto: CreateRuleDto): Promise<Rule> {
    this.assertValidCondition(dto.condition);
    const latest = await this.rules.findOne({
      where: { code: dto.code },
      order: { version: 'DESC' },
    });
    const rule = this.rules.create({
      ...dto,
      condition: dto.condition as RulesLogic,
      version: latest ? latest.version + 1 : 1,
      status: RuleStatus.DRAFT,
    });
    return this.rules.save(rule);
  }

  /**
   * Approved rules are immutable: editing one creates a new DRAFT version, so
   * every past report stays traceable to the exact rule text it used.
   */
  async update(id: string, dto: UpdateRuleDto): Promise<Rule> {
    const rule = await this.findOne(id);
    if (dto.condition) this.assertValidCondition(dto.condition);

    if (rule.status === RuleStatus.APPROVED) {
      const {
        id: _id,
        createdAt: _c,
        updatedAt: _u,
        approvedAt: _a,
        approvedBy: _b,
        ...rest
      } = rule;
      return this.rules.save(
        this.rules.create({
          ...rest,
          ...dto,
          condition: (dto.condition ?? rule.condition) as RulesLogic,
          version: rule.version + 1,
          status: RuleStatus.DRAFT,
        }),
      );
    }
    Object.assign(rule, dto);
    return this.rules.save(rule);
  }

  async review(id: string, dto: ReviewRuleDto, reviewerId: string): Promise<Rule> {
    const rule = await this.findOne(id);
    if (dto.status === RuleStatus.APPROVED) {
      // Only one approved version per code at a time.
      await this.rules.update(
        { code: rule.code, status: RuleStatus.APPROVED },
        { status: RuleStatus.ARCHIVED },
      );
      rule.approvedBy = reviewerId;
      rule.approvedAt = new Date();
    }
    rule.status = dto.status;
    return this.rules.save(rule);
  }

  /** Dry-run a single rule against sample facts (admin "live test"). */
  testRule(
    condition: Record<string, unknown>,
    facts: Record<string, unknown>,
  ): { matched: boolean } {
    this.assertValidCondition(condition);
    return { matched: jsonLogic.truthy(jsonLogic.apply(condition as RulesLogic, facts)) };
  }

  private assertValidCondition(condition: Record<string, unknown>): void {
    try {
      jsonLogic.apply(condition as RulesLogic, {});
    } catch (err) {
      throw new BadRequestException(`Invalid JSON-Logic condition: ${(err as Error).message}`);
    }
  }
}
