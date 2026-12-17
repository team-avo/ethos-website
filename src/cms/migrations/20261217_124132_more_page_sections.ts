import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_photo_align" AS ENUM('center', 'left');
  CREATE TYPE "public"."enum_pages_blocks_gallery_width" AS ENUM('normal', 'full');
  CREATE TYPE "public"."enum_pages_blocks_gallery_shape" AS ENUM('original', 'square', 'landscape');
  CREATE TYPE "public"."enum_pages_blocks_space_height" AS ENUM('32', '64', '100');
  CREATE TYPE "public"."enum__pages_v_blocks_photo_align" AS ENUM('center', 'left');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_width" AS ENUM('normal', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_gallery_shape" AS ENUM('original', 'square', 'landscape');
  CREATE TYPE "public"."enum__pages_v_blocks_space_height" AS ENUM('32', '64', '100');
  CREATE TABLE "pages_blocks_team_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_space" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"height" "enum_pages_blocks_space_height" DEFAULT '64',
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_team_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_space" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"height" "enum__pages_v_blocks_space_height" DEFAULT '64',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_photo" ADD COLUMN "align" "enum_pages_blocks_photo_align" DEFAULT 'center';
  ALTER TABLE "pages_blocks_gallery" ADD COLUMN "width" "enum_pages_blocks_gallery_width" DEFAULT 'normal';
  ALTER TABLE "pages_blocks_gallery" ADD COLUMN "shape" "enum_pages_blocks_gallery_shape" DEFAULT 'original';
  ALTER TABLE "pages_blocks_gallery" ADD COLUMN "zoom" boolean DEFAULT true;
  ALTER TABLE "pages" ADD COLUMN "featured_photo_id" integer;
  ALTER TABLE "_pages_v_blocks_photo" ADD COLUMN "align" "enum__pages_v_blocks_photo_align" DEFAULT 'center';
  ALTER TABLE "_pages_v_blocks_gallery" ADD COLUMN "width" "enum__pages_v_blocks_gallery_width" DEFAULT 'normal';
  ALTER TABLE "_pages_v_blocks_gallery" ADD COLUMN "shape" "enum__pages_v_blocks_gallery_shape" DEFAULT 'original';
  ALTER TABLE "_pages_v_blocks_gallery" ADD COLUMN "zoom" boolean DEFAULT true;
  ALTER TABLE "_pages_v" ADD COLUMN "version_featured_photo_id" integer;
  ALTER TABLE "team" ADD COLUMN "summary" varchar;
  ALTER TABLE "_team_v" ADD COLUMN "version_summary" varchar;
  ALTER TABLE "pages_blocks_team_list" ADD CONSTRAINT "pages_blocks_team_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_space" ADD CONSTRAINT "pages_blocks_space_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_team_list" ADD CONSTRAINT "_pages_v_blocks_team_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_space" ADD CONSTRAINT "_pages_v_blocks_space_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_team_list_order_idx" ON "pages_blocks_team_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_team_list_parent_id_idx" ON "pages_blocks_team_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_team_list_path_idx" ON "pages_blocks_team_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_space_order_idx" ON "pages_blocks_space" USING btree ("_order");
  CREATE INDEX "pages_blocks_space_parent_id_idx" ON "pages_blocks_space" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_space_path_idx" ON "pages_blocks_space" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_team_list_order_idx" ON "_pages_v_blocks_team_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_team_list_parent_id_idx" ON "_pages_v_blocks_team_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_team_list_path_idx" ON "_pages_v_blocks_team_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_space_order_idx" ON "_pages_v_blocks_space" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_space_parent_id_idx" ON "_pages_v_blocks_space" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_space_path_idx" ON "_pages_v_blocks_space" USING btree ("_path");
  ALTER TABLE "pages" ADD CONSTRAINT "pages_featured_photo_id_media_id_fk" FOREIGN KEY ("featured_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_featured_photo_id_media_id_fk" FOREIGN KEY ("version_featured_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_featured_photo_idx" ON "pages" USING btree ("featured_photo_id");
  CREATE INDEX "_pages_v_version_version_featured_photo_idx" ON "_pages_v" USING btree ("version_featured_photo_id");`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_team_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_space" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_team_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_space" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_team_list" CASCADE;
  DROP TABLE "pages_blocks_space" CASCADE;
  DROP TABLE "_pages_v_blocks_team_list" CASCADE;
  DROP TABLE "_pages_v_blocks_space" CASCADE;
  ALTER TABLE "pages" DROP CONSTRAINT "pages_featured_photo_id_media_id_fk";
  
  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_featured_photo_id_media_id_fk";
  
  DROP INDEX "pages_featured_photo_idx";
  DROP INDEX "_pages_v_version_version_featured_photo_idx";
  ALTER TABLE "pages_blocks_photo" DROP COLUMN "align";
  ALTER TABLE "pages_blocks_gallery" DROP COLUMN "width";
  ALTER TABLE "pages_blocks_gallery" DROP COLUMN "shape";
  ALTER TABLE "pages_blocks_gallery" DROP COLUMN "zoom";
  ALTER TABLE "pages" DROP COLUMN "featured_photo_id";
  ALTER TABLE "_pages_v_blocks_photo" DROP COLUMN "align";
  ALTER TABLE "_pages_v_blocks_gallery" DROP COLUMN "width";
  ALTER TABLE "_pages_v_blocks_gallery" DROP COLUMN "shape";
  ALTER TABLE "_pages_v_blocks_gallery" DROP COLUMN "zoom";
  ALTER TABLE "_pages_v" DROP COLUMN "version_featured_photo_id";
  ALTER TABLE "team" DROP COLUMN "summary";
  ALTER TABLE "_team_v" DROP COLUMN "version_summary";
  DROP TYPE "public"."enum_pages_blocks_photo_align";
  DROP TYPE "public"."enum_pages_blocks_gallery_width";
  DROP TYPE "public"."enum_pages_blocks_gallery_shape";
  DROP TYPE "public"."enum_pages_blocks_space_height";
  DROP TYPE "public"."enum__pages_v_blocks_photo_align";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_width";
  DROP TYPE "public"."enum__pages_v_blocks_gallery_shape";
  DROP TYPE "public"."enum__pages_v_blocks_space_height";`);
}
