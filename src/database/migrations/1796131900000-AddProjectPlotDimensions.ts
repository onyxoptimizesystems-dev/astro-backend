import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProjectPlotDimensions1796131900000 implements MigrationInterface {
  name = 'AddProjectPlotDimensions1796131900000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "vastu_projects" ADD "plot_dimensions" jsonb`);
    // One plan per floor, ground (0) to third (3). Existing rows outside that range must be fixed first.
    await queryRunner.query(
      `ALTER TABLE "vastu_plans" ADD CONSTRAINT "CHK_vastu_plans_floor_number" CHECK ("floor_number" BETWEEN 0 AND 3)`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_8591f2adb7e7dbea83b8c33b1a"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_vastu_plans_project_floor" ON "vastu_plans" ("project_id", "floor_number")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."UQ_vastu_plans_project_floor"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_8591f2adb7e7dbea83b8c33b1a" ON "vastu_plans" ("project_id", "floor_number")`,
    );
    await queryRunner.query(`ALTER TABLE "vastu_plans" DROP CONSTRAINT "CHK_vastu_plans_floor_number"`);
    await queryRunner.query(`ALTER TABLE "vastu_projects" DROP COLUMN "plot_dimensions"`);
  }
}
