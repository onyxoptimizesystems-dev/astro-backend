import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * K5: one "self" birth profile per user (Home shows its running dasha). Existing users get their
 * earliest profile saved with relation 'self' marked, so Home works without a prompt for them.
 */
export class AddBirthProfileIsSelf1796660000000 implements MigrationInterface {
  name = 'AddBirthProfileIsSelf1796660000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "astrology_birth_profiles" ADD "is_self" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `UPDATE "astrology_birth_profiles" p SET "is_self" = true
       WHERE p."id" IN (
         SELECT DISTINCT ON ("user_id") "id" FROM "astrology_birth_profiles"
         WHERE "relation" = 'self' ORDER BY "user_id", "created_at" ASC
       )`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_astrology_birth_profiles_self" ON "astrology_birth_profiles" ("user_id") WHERE "is_self"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."UQ_astrology_birth_profiles_self"`);
    await queryRunner.query(`ALTER TABLE "astrology_birth_profiles" DROP COLUMN "is_self"`);
  }
}
