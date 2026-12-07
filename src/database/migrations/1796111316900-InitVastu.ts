import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitVastu1796111316900 implements MigrationInterface {
  name = 'InitVastu1796111316900';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."vastu_plans_file_type_enum" AS ENUM('dxf', 'dwg', 'pdf', 'image')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vastu_plans_status_enum" AS ENUM('awaiting_upload', 'uploaded', 'parsing', 'parsed', 'model_draft', 'confirmed', 'failed')`,
    );
    await queryRunner.query(
      `CREATE TABLE "vastu_plans" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "project_id" uuid NOT NULL, "floor_label" character varying(80) NOT NULL DEFAULT 'Ground floor', "floor_number" integer NOT NULL DEFAULT '0', "file_type" "public"."vastu_plans_file_type_enum", "original_file_name" character varying(255), "file_key" character varying(500), "file_size_bytes" bigint, "status" "public"."vastu_plans_status_enum" NOT NULL, "parsed_model" jsonb, "plan_model" jsonb, "parse_confidence" real, "confirmed_at" TIMESTAMP WITH TIME ZONE, "error_message" text, CONSTRAINT "PK_3998ecf6ac30cd5117c51354eae" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8591f2adb7e7dbea83b8c33b1a" ON "vastu_plans" ("project_id", "floor_number") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vastu_projects_plan_type_enum" AS ENUM('house', 'flat', 'office', 'shop', 'industrial', 'society', 'empty_plot')`,
    );
    await queryRunner.query(
      `CREATE TABLE "vastu_projects" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid NOT NULL, "name" character varying(120) NOT NULL, "plan_type" "public"."vastu_projects_plan_type_enum" NOT NULL, "address" character varying(300), "notes" text, CONSTRAINT "PK_280ea49f2f89519818267b75be9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_c39c934930e2ae579a457853ca" ON "vastu_projects" ("user_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vastu_analyses_status_enum" AS ENUM('queued', 'processing', 'completed', 'failed')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."vastu_analyses_plan_type_enum" AS ENUM('house', 'flat', 'office', 'shop', 'industrial', 'society', 'empty_plot')`,
    );
    await queryRunner.query(
      `CREATE TABLE "vastu_analyses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "plan_id" uuid NOT NULL, "user_id" uuid NOT NULL, "status" "public"."vastu_analyses_status_enum" NOT NULL DEFAULT 'queued', "plan_type" "public"."vastu_analyses_plan_type_enum" NOT NULL, "input_model" jsonb NOT NULL, "overall_score" smallint, "grade" character varying(16), "defect_count" integer NOT NULL DEFAULT '0', "result" jsonb, "rule_refs" text array NOT NULL DEFAULT '{}', "error_message" text, "completed_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_fcf71c9b09e45431acb696c7b93" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_10612840a356adadc9fa8ec6cd" ON "vastu_analyses" ("user_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_511ac5a75681b65d814d21c0f8" ON "vastu_analyses" ("plan_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."rules_module_enum" AS ENUM('vastu', 'prashna', 'samudrik', 'hast_rekha', 'astrology')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."rules_confidence_enum" AS ENUM('explicit', 'interpreted', 'placeholder')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."rules_status_enum" AS ENUM('draft', 'approved', 'rejected', 'archived')`,
    );
    await queryRunner.query(
      `CREATE TABLE "rules" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "code" character varying(64) NOT NULL, "version" integer NOT NULL DEFAULT '1', "module" "public"."rules_module_enum" NOT NULL, "scope" character varying(32) NOT NULL, "condition" jsonb NOT NULL, "effect" character varying(16) NOT NULL, "severity" smallint NOT NULL, "weight" real NOT NULL DEFAULT '1', "priority" integer NOT NULL DEFAULT '0', "conflict_key" character varying(64), "result_en" text NOT NULL, "result_hi" text, "remedy_codes" text array NOT NULL DEFAULT '{}', "source" jsonb NOT NULL, "confidence" "public"."rules_confidence_enum" NOT NULL DEFAULT 'explicit', "status" "public"."rules_status_enum" NOT NULL DEFAULT 'draft', "approved_by" uuid, "approved_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_10fef696a7d61140361b1b23608" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1fa1ef2482cc21d3d6184cbf62" ON "rules" ("code", "version") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_01eeabea1ea6b5eb1c78bc3938" ON "rules" ("module", "status") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."remedies_module_enum" AS ENUM('vastu', 'prashna', 'samudrik', 'hast_rekha', 'astrology')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."remedies_type_enum" AS ENUM('non_demolition', 'placement', 'structural', 'ritual')`,
    );
    await queryRunner.query(
      `CREATE TABLE "remedies" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "code" character varying(64) NOT NULL, "module" "public"."remedies_module_enum" NOT NULL, "type" "public"."remedies_type_enum" NOT NULL, "title_en" character varying(200) NOT NULL, "title_hi" character varying(200), "description_en" text NOT NULL, "description_hi" text, "sort_order" integer NOT NULL DEFAULT '100', "source" jsonb, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_a92c5f555c2fb0e63905a9cb985" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_c112b478750da3250eae71a182" ON "remedies" ("code") `,
    );
    await queryRunner.query(
      `ALTER TABLE "vastu_plans" ADD CONSTRAINT "FK_e490cad0ad50855199fbf628b0c" FOREIGN KEY ("project_id") REFERENCES "vastu_projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "vastu_analyses" ADD CONSTRAINT "FK_c249255f8516220f6bd0b88ba7b" FOREIGN KEY ("plan_id") REFERENCES "vastu_plans"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "vastu_analyses" DROP CONSTRAINT "FK_c249255f8516220f6bd0b88ba7b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "vastu_plans" DROP CONSTRAINT "FK_e490cad0ad50855199fbf628b0c"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_c112b478750da3250eae71a182"`);
    await queryRunner.query(`DROP TABLE "remedies"`);
    await queryRunner.query(`DROP TYPE "public"."remedies_type_enum"`);
    await queryRunner.query(`DROP TYPE "public"."remedies_module_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_01eeabea1ea6b5eb1c78bc3938"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_1fa1ef2482cc21d3d6184cbf62"`);
    await queryRunner.query(`DROP TABLE "rules"`);
    await queryRunner.query(`DROP TYPE "public"."rules_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."rules_confidence_enum"`);
    await queryRunner.query(`DROP TYPE "public"."rules_module_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_511ac5a75681b65d814d21c0f8"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_10612840a356adadc9fa8ec6cd"`);
    await queryRunner.query(`DROP TABLE "vastu_analyses"`);
    await queryRunner.query(`DROP TYPE "public"."vastu_analyses_plan_type_enum"`);
    await queryRunner.query(`DROP TYPE "public"."vastu_analyses_status_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_c39c934930e2ae579a457853ca"`);
    await queryRunner.query(`DROP TABLE "vastu_projects"`);
    await queryRunner.query(`DROP TYPE "public"."vastu_projects_plan_type_enum"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_8591f2adb7e7dbea83b8c33b1a"`);
    await queryRunner.query(`DROP TABLE "vastu_plans"`);
    await queryRunner.query(`DROP TYPE "public"."vastu_plans_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."vastu_plans_file_type_enum"`);
  }
}
