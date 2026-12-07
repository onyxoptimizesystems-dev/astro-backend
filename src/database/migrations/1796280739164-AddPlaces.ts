import { MigrationInterface, QueryRunner } from 'typeorm';

/** GeoNames places for birthplace search, with a trigram index for prefix and fuzzy matching. */
export class AddPlaces1796280739164 implements MigrationInterface {
  name = 'AddPlaces1796280739164';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
    await queryRunner.query(
      `CREATE TABLE "places" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "geoname_id" integer NOT NULL, "name" character varying(200) NOT NULL, "search_name" character varying(200) NOT NULL, "district" character varying(120), "state" character varying(120), "country_code" character(2) NOT NULL, "country_name" character varying(80) NOT NULL, "latitude" double precision NOT NULL, "longitude" double precision NOT NULL, "timezone" character varying(40) NOT NULL, "population" integer NOT NULL DEFAULT '0', "rank" smallint NOT NULL DEFAULT '0', CONSTRAINT "UQ_1f9261d8e2244e9d3d6bf90f8fa" UNIQUE ("geoname_id"), CONSTRAINT "PK_1afab86e226b4c3bc9a74465c12" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_places_search_name_trgm" ON "places" USING GIN ("search_name" gin_trgm_ops)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_places_search_name_trgm"`);
    await queryRunner.query(`DROP TABLE "places"`);
  }
}
