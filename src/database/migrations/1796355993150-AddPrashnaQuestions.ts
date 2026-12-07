import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPrashnaQuestions1796355993150 implements MigrationInterface {
    name = 'AddPrashnaQuestions1796355993150'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "prashna_questions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid NOT NULL, "category_id" character varying(32) NOT NULL, "question" character varying(500) NOT NULL, "asked_at" TIMESTAMP WITH TIME ZONE NOT NULL, "latitude" double precision NOT NULL, "longitude" double precision NOT NULL, "place_name" character varying(200) NOT NULL, "timezone" character varying(60) NOT NULL, "location_source" character varying(16) NOT NULL, "verdict" character varying(16) NOT NULL, "confidence" smallint NOT NULL, "reading" jsonb NOT NULL, CONSTRAINT "PK_07ef9fc3be0f472860977f1ff67" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_dd7d908fc27c5aeaabbf171859" ON "prashna_questions" ("user_id", "category_id", "asked_at") `);
        await queryRunner.query(`CREATE INDEX "IDX_b80a3191d612761f68c86159a0" ON "prashna_questions" ("user_id", "asked_at") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_b80a3191d612761f68c86159a0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_dd7d908fc27c5aeaabbf171859"`);
        await queryRunner.query(`DROP TABLE "prashna_questions"`);
    }

}
