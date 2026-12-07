import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPlanParseReport1796112637587 implements MigrationInterface {
  name = 'AddPlanParseReport1796112637587';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vastu_plans" ADD "parse_report" jsonb`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vastu_plans" DROP COLUMN "parse_report"`);
  }
}
