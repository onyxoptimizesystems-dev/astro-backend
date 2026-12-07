import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAstrologyBirthProfiles1796279956894 implements MigrationInterface {
  name = 'AddAstrologyBirthProfiles1796279956894';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "astrology_birth_profiles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "user_id" uuid NOT NULL, "name" character varying(120) NOT NULL, "relation" character varying(10) NOT NULL, "gender" character varying(10) NOT NULL, "birth_date_time" character varying(19) NOT NULL, "birth_utc" TIMESTAMP WITH TIME ZONE NOT NULL, "place" character varying(160) NOT NULL, "latitude" double precision NOT NULL, "longitude" double precision NOT NULL, "timezone" character varying(60) NOT NULL, CONSTRAINT "PK_a868fe32ca8e76f02f554f44f16" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_edae40eec263d1a2b4cd952930" ON "astrology_birth_profiles" ("user_id", "created_at") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_edae40eec263d1a2b4cd952930"`);
    await queryRunner.query(`DROP TABLE "astrology_birth_profiles"`);
  }
}
