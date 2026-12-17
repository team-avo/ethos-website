import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_photo_text_photo_size" AS ENUM('half', '40', '30');
  CREATE TYPE "public"."enum__pages_v_blocks_photo_text_photo_size" AS ENUM('half', '40', '30');
  CREATE TYPE "public"."enum_activity_action" AS ENUM('created', 'edited', 'editedDraft', 'published', 'unpublished', 'deleted', 'uploaded', 'loggedIn');
  CREATE TABLE "activity" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"who" varchar,
  	"action" "enum_activity_action" NOT NULL,
  	"area" varchar,
  	"item_title" varchar,
  	"changes" varchar,
  	"user_id" integer,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "activity_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"posts_id" integer,
  	"team_id" integer,
  	"media_id" integer,
  	"categories_id" integer,
  	"tags_id" integer,
  	"users_id" integer
  );
  
  ALTER TABLE "pages_blocks_photo_text" ADD COLUMN "photo_size" "enum_pages_blocks_photo_text_photo_size" DEFAULT 'half';
  ALTER TABLE "_pages_v_blocks_photo_text" ADD COLUMN "photo_size" "enum__pages_v_blocks_photo_text_photo_size" DEFAULT 'half';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "activity_id" integer;
  ALTER TABLE "activity" ADD CONSTRAINT "activity_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."activity"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_team_fk" FOREIGN KEY ("team_id") REFERENCES "public"."team"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "activity_rels" ADD CONSTRAINT "activity_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "activity_user_idx" ON "activity" USING btree ("user_id");
  CREATE INDEX "activity_created_at_idx" ON "activity" USING btree ("created_at");
  CREATE INDEX "activity_rels_order_idx" ON "activity_rels" USING btree ("order");
  CREATE INDEX "activity_rels_parent_idx" ON "activity_rels" USING btree ("parent_id");
  CREATE INDEX "activity_rels_path_idx" ON "activity_rels" USING btree ("path");
  CREATE INDEX "activity_rels_pages_id_idx" ON "activity_rels" USING btree ("pages_id");
  CREATE INDEX "activity_rels_posts_id_idx" ON "activity_rels" USING btree ("posts_id");
  CREATE INDEX "activity_rels_team_id_idx" ON "activity_rels" USING btree ("team_id");
  CREATE INDEX "activity_rels_media_id_idx" ON "activity_rels" USING btree ("media_id");
  CREATE INDEX "activity_rels_categories_id_idx" ON "activity_rels" USING btree ("categories_id");
  CREATE INDEX "activity_rels_tags_id_idx" ON "activity_rels" USING btree ("tags_id");
  CREATE INDEX "activity_rels_users_id_idx" ON "activity_rels" USING btree ("users_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_activity_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."activity"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_activity_id_idx" ON "payload_locked_documents_rels" USING btree ("activity_id");`);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "activity" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "activity_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "activity" CASCADE;
  DROP TABLE "activity_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_activity_fk";
  
  DROP INDEX "payload_locked_documents_rels_activity_id_idx";
  ALTER TABLE "pages_blocks_photo_text" DROP COLUMN "photo_size";
  ALTER TABLE "_pages_v_blocks_photo_text" DROP COLUMN "photo_size";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "activity_id";
  DROP TYPE "public"."enum_pages_blocks_photo_text_photo_size";
  DROP TYPE "public"."enum__pages_v_blocks_photo_text_photo_size";
  DROP TYPE "public"."enum_activity_action";`);
}
