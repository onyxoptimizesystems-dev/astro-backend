import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPlanTraceSetup1796114049513 implements MigrationInterface {
  name = 'AddPlanTraceSetup1796114049513';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vastu_plans" ADD "trace_setup" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vastu_plans" DROP COLUMN "trace_setup"`);
  }
}
