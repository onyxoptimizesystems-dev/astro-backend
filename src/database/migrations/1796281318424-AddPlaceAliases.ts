import { MigrationInterface, QueryRunner } from 'typeorm';

/** Old and alternate place names (Bombay → Mumbai) with a trigram index for search. */
export class AddPlaceAliases1796281318424 implements MigrationInterface {
  name = 'AddPlaceAliases1796281318424';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "place_aliases" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "geoname_id" integer NOT NULL, "name" character varying(200) NOT NULL, "search_name" character varying(200) NOT NULL, CONSTRAINT "PK_84d524dc0773da3162f24034928" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_49cb1fc645ab0679ce4797f418" ON "place_aliases" ("geoname_id", "search_name") `,
    );
    await queryRunner.query(
      `ALTER TABLE "place_aliases" ADD CONSTRAINT "FK_f0be08b0de1ebdbe3f70f1d5113" FOREIGN KEY ("geoname_id") REFERENCES "places"("geoname_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_place_aliases_search_name_trgm" ON "place_aliases" USING GIN ("search_name" gin_trgm_ops)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_place_aliases_search_name_trgm"`);
    await queryRunner.query(
      `ALTER TABLE "place_aliases" DROP CONSTRAINT "FK_f0be08b0de1ebdbe3f70f1d5113"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_49cb1fc645ab0679ce4797f418"`);
    await queryRunner.query(`DROP TABLE "place_aliases"`);
  }
}
