import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`users_sessions\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`created_at\` text,
    \`expires_at\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`users_sessions_order_idx\` ON \`users_sessions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`users_sessions_parent_id_idx\` ON \`users_sessions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`users\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`role\` text DEFAULT 'editor' NOT NULL,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`email\` text NOT NULL,
    \`reset_password_token\` text,
    \`reset_password_expiration\` text,
    \`salt\` text,
    \`hash\` text,
    \`reset_password_requested_at\` text,
    \`login_attempts\` numeric DEFAULT 0,
    \`lock_until\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`users_updated_at_idx\` ON \`users\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`users_created_at_idx\` ON \`users\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_email_idx\` ON \`users\` (\`email\`);`)
  await db.run(sql`CREATE TABLE \`contact_submissions\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`name\` text NOT NULL,
    \`email\` text NOT NULL,
    \`phone\` text,
    \`country\` text,
    \`matter_type\` text,
    \`message\` text NOT NULL,
    \`submitted_at\` text,
    \`status\` text DEFAULT 'new',
    \`source_url\` text,
    \`accept_language\` text,
    \`user_agent\` text,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`contact_submissions_updated_at_idx\` ON \`contact_submissions\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`contact_submissions_created_at_idx\` ON \`contact_submissions\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`media\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`alt\` text NOT NULL,
    \`_objectkey\` text,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`url\` text,
    \`thumbnail_u_r_l\` text,
    \`filename\` text,
    \`mime_type\` text,
    \`filesize\` numeric,
    \`width\` numeric,
    \`height\` numeric,
    \`focal_x\` numeric,
    \`focal_y\` numeric,
    \`sizes_thumbnail_url\` text,
    \`sizes_thumbnail_width\` numeric,
    \`sizes_thumbnail_height\` numeric,
    \`sizes_thumbnail_mime_type\` text,
    \`sizes_thumbnail_filesize\` numeric,
    \`sizes_thumbnail_filename\` text,
    \`sizes_card_url\` text,
    \`sizes_card_width\` numeric,
    \`sizes_card_height\` numeric,
    \`sizes_card_mime_type\` text,
    \`sizes_card_filesize\` numeric,
    \`sizes_card_filename\` text,
    \`sizes_hero_url\` text,
    \`sizes_hero_width\` numeric,
    \`sizes_hero_height\` numeric,
    \`sizes_hero_mime_type\` text,
    \`sizes_hero_filesize\` numeric,
    \`sizes_hero_filename\` text,
    \`sizes_og_url\` text,
    \`sizes_og_width\` numeric,
    \`sizes_og_height\` numeric,
    \`sizes_og_mime_type\` text,
    \`sizes_og_filesize\` numeric,
    \`sizes_og_filename\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`media_updated_at_idx\` ON \`media\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`media_created_at_idx\` ON \`media\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`media_filename_idx\` ON \`media\` (\`filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_thumbnail_sizes_thumbnail_filename_idx\` ON \`media\` (\`sizes_thumbnail_filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_card_sizes_card_filename_idx\` ON \`media\` (\`sizes_card_filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_hero_sizes_hero_filename_idx\` ON \`media\` (\`sizes_hero_filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_og_sizes_og_filename_idx\` ON \`media\` (\`sizes_og_filename\`);`)
  await db.run(sql`CREATE TABLE \`pages\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`slug\` text NOT NULL,
    \`content\` text,
    \`hero_image_id\` integer,
    \`meta_title\` text,
    \`meta_description\` text,
    \`meta_image_id\` integer,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`hero_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`pages_slug_idx\` ON \`pages\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`pages_hero_image_idx\` ON \`pages\` (\`hero_image_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_meta_meta_image_idx\` ON \`pages\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_updated_at_idx\` ON \`pages\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`pages_created_at_idx\` ON \`pages\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`practice_areas_key_services\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`description\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`practice_areas\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`practice_areas_key_services_order_idx\` ON \`practice_areas_key_services\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_key_services_parent_id_idx\` ON \`practice_areas_key_services\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`practice_areas_faq\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`question\` text NOT NULL,
    \`answer\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`practice_areas\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`practice_areas_faq_order_idx\` ON \`practice_areas_faq\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_faq_parent_id_idx\` ON \`practice_areas_faq\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`practice_areas\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`slug\` text NOT NULL,
    \`description\` text,
    \`excerpt\` text,
    \`icon\` text,
    \`featured_image_id\` integer,
    \`order\` numeric,
    \`meta_title\` text,
    \`meta_description\` text,
    \`meta_image_id\` integer,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`featured_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`practice_areas_slug_idx\` ON \`practice_areas\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_featured_image_idx\` ON \`practice_areas\` (\`featured_image_id\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_meta_meta_image_idx\` ON \`practice_areas\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_updated_at_idx\` ON \`practice_areas\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_created_at_idx\` ON \`practice_areas\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`practice_areas_rels\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`order\` integer,
    \`parent_id\` integer NOT NULL,
    \`path\` text NOT NULL,
    \`experience_id\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`practice_areas\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`experience_id\`) REFERENCES \`experience\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`practice_areas_rels_order_idx\` ON \`practice_areas_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_rels_parent_idx\` ON \`practice_areas_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_rels_path_idx\` ON \`practice_areas_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`practice_areas_rels_experience_id_idx\` ON \`practice_areas_rels\` (\`experience_id\`);`)
  await db.run(sql`CREATE TABLE \`experience\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`slug\` text NOT NULL,
    \`practice_area_id\` integer,
    \`country\` text,
    \`challenge\` text,
    \`approach\` text,
    \`outcome\` text,
    \`year\` numeric,
    \`matter_value\` text,
    \`featured_image_id\` integer,
    \`meta_title\` text,
    \`meta_description\` text,
    \`meta_image_id\` integer,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`practice_area_id\`) REFERENCES \`practice_areas\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`featured_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`experience_slug_idx\` ON \`experience\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`experience_practice_area_idx\` ON \`experience\` (\`practice_area_id\`);`)
  await db.run(sql`CREATE INDEX \`experience_featured_image_idx\` ON \`experience\` (\`featured_image_id\`);`)
  await db.run(sql`CREATE INDEX \`experience_meta_meta_image_idx\` ON \`experience\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`experience_updated_at_idx\` ON \`experience\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`experience_created_at_idx\` ON \`experience\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`insights_tags\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`tag\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`insights\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`insights_tags_order_idx\` ON \`insights_tags\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`insights_tags_parent_id_idx\` ON \`insights_tags\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`insights\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`slug\` text NOT NULL,
    \`content\` text,
    \`excerpt\` text,
    \`published_date\` text NOT NULL,
    \`category\` text NOT NULL,
    \`practice_area_id\` integer,
    \`target_audience\` text,
    \`featured_image_id\` integer,
    \`meta_title\` text,
    \`meta_description\` text,
    \`meta_image_id\` integer,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`practice_area_id\`) REFERENCES \`practice_areas\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`featured_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`insights_slug_idx\` ON \`insights\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`insights_practice_area_idx\` ON \`insights\` (\`practice_area_id\`);`)
  await db.run(sql`CREATE INDEX \`insights_featured_image_idx\` ON \`insights\` (\`featured_image_id\`);`)
  await db.run(sql`CREATE INDEX \`insights_meta_meta_image_idx\` ON \`insights\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`insights_updated_at_idx\` ON \`insights\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`insights_created_at_idx\` ON \`insights\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`faq_pages_questions\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`question\` text NOT NULL,
    \`answer\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`faq_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`faq_pages_questions_order_idx\` ON \`faq_pages_questions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`faq_pages_questions_parent_id_idx\` ON \`faq_pages_questions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`faq_pages\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`slug\` text NOT NULL,
    \`topic\` text,
    \`meta_title\` text,
    \`meta_description\` text,
    \`meta_image_id\` integer,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`faq_pages_slug_idx\` ON \`faq_pages\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`faq_pages_meta_meta_image_idx\` ON \`faq_pages\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`faq_pages_updated_at_idx\` ON \`faq_pages\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`faq_pages_created_at_idx\` ON \`faq_pages\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`nationality_guides_key_topics\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`topic\` text NOT NULL,
    \`description\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`nationality_guides\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`nationality_guides_key_topics_order_idx\` ON \`nationality_guides_key_topics\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_key_topics_parent_id_idx\` ON \`nationality_guides_key_topics\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`nationality_guides\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`slug\` text NOT NULL,
    \`country\` text NOT NULL,
    \`flag_icon\` text,
    \`content\` text,
    \`featured_image_id\` integer,
    \`meta_title\` text,
    \`meta_description\` text,
    \`meta_image_id\` integer,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`featured_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`nationality_guides_slug_idx\` ON \`nationality_guides\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_featured_image_idx\` ON \`nationality_guides\` (\`featured_image_id\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_meta_meta_image_idx\` ON \`nationality_guides\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_updated_at_idx\` ON \`nationality_guides\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_created_at_idx\` ON \`nationality_guides\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`nationality_guides_rels\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`order\` integer,
    \`parent_id\` integer NOT NULL,
    \`path\` text NOT NULL,
    \`insights_id\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`nationality_guides\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`insights_id\`) REFERENCES \`insights\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`nationality_guides_rels_order_idx\` ON \`nationality_guides_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_rels_parent_idx\` ON \`nationality_guides_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_rels_path_idx\` ON \`nationality_guides_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`nationality_guides_rels_insights_id_idx\` ON \`nationality_guides_rels\` (\`insights_id\`);`)
  await db.run(sql`CREATE TABLE \`legal_guides\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`title\` text NOT NULL,
    \`slug\` text NOT NULL,
    \`content\` text,
    \`excerpt\` text,
    \`featured_image_id\` integer,
    \`order\` numeric,
    \`meta_title\` text,
    \`meta_description\` text,
    \`meta_image_id\` integer,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    FOREIGN KEY (\`featured_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
    FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`legal_guides_slug_idx\` ON \`legal_guides\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`legal_guides_featured_image_idx\` ON \`legal_guides\` (\`featured_image_id\`);`)
  await db.run(sql`CREATE INDEX \`legal_guides_meta_meta_image_idx\` ON \`legal_guides\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`legal_guides_updated_at_idx\` ON \`legal_guides\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`legal_guides_created_at_idx\` ON \`legal_guides\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`legal_guides_rels\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`order\` integer,
    \`parent_id\` integer NOT NULL,
    \`path\` text NOT NULL,
    \`legal_guides_id\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`legal_guides\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`legal_guides_id\`) REFERENCES \`legal_guides\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`legal_guides_rels_order_idx\` ON \`legal_guides_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`legal_guides_rels_parent_idx\` ON \`legal_guides_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`legal_guides_rels_path_idx\` ON \`legal_guides_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`legal_guides_rels_legal_guides_id_idx\` ON \`legal_guides_rels\` (\`legal_guides_id\`);`)
  await db.run(sql`CREATE TABLE \`credentials\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`type\` text NOT NULL,
    \`title\` text NOT NULL,
    \`institution\` text,
    \`year\` numeric,
    \`description\` text,
    \`order\` numeric,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`credentials_updated_at_idx\` ON \`credentials\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`credentials_created_at_idx\` ON \`credentials\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`testimonials\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`quote\` text NOT NULL,
    \`client_name\` text NOT NULL,
    \`client_country\` text,
    \`matter_type\` text,
    \`approved\` integer DEFAULT false,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`testimonials_updated_at_idx\` ON \`testimonials\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`testimonials_created_at_idx\` ON \`testimonials\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_kv\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`key\` text NOT NULL,
    \`data\` text NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`payload_kv_key_idx\` ON \`payload_kv\` (\`key\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`global_slug\` text,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_global_slug_idx\` ON \`payload_locked_documents\` (\`global_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_updated_at_idx\` ON \`payload_locked_documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_created_at_idx\` ON \`payload_locked_documents\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents_rels\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`order\` integer,
    \`parent_id\` integer NOT NULL,
    \`path\` text NOT NULL,
    \`users_id\` integer,
    \`contact_submissions_id\` integer,
    \`media_id\` integer,
    \`pages_id\` integer,
    \`practice_areas_id\` integer,
    \`experience_id\` integer,
    \`insights_id\` integer,
    \`faq_pages_id\` integer,
    \`nationality_guides_id\` integer,
    \`legal_guides_id\` integer,
    \`credentials_id\` integer,
    \`testimonials_id\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`contact_submissions_id\`) REFERENCES \`contact_submissions\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`pages_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`practice_areas_id\`) REFERENCES \`practice_areas\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`experience_id\`) REFERENCES \`experience\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`insights_id\`) REFERENCES \`insights\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`faq_pages_id\`) REFERENCES \`faq_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`nationality_guides_id\`) REFERENCES \`nationality_guides\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`legal_guides_id\`) REFERENCES \`legal_guides\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`credentials_id\`) REFERENCES \`credentials\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`testimonials_id\`) REFERENCES \`testimonials\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_contact_submissions_id_idx\` ON \`payload_locked_documents_rels\` (\`contact_submissions_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`pages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_practice_areas_id_idx\` ON \`payload_locked_documents_rels\` (\`practice_areas_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_experience_id_idx\` ON \`payload_locked_documents_rels\` (\`experience_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_insights_id_idx\` ON \`payload_locked_documents_rels\` (\`insights_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_faq_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`faq_pages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_nationality_guides_id_idx\` ON \`payload_locked_documents_rels\` (\`nationality_guides_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_legal_guides_id_idx\` ON \`payload_locked_documents_rels\` (\`legal_guides_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_credentials_id_idx\` ON \`payload_locked_documents_rels\` (\`credentials_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_testimonials_id_idx\` ON \`payload_locked_documents_rels\` (\`testimonials_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`key\` text,
    \`value\` text,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_key_idx\` ON \`payload_preferences\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_updated_at_idx\` ON \`payload_preferences\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_created_at_idx\` ON \`payload_preferences\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences_rels\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`order\` integer,
    \`parent_id\` integer NOT NULL,
    \`path\` text NOT NULL,
    \`users_id\` integer,
    FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_preferences\`(\`id\`) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_order_idx\` ON \`payload_preferences_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_parent_idx\` ON \`payload_preferences_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_path_idx\` ON \`payload_preferences_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_users_id_idx\` ON \`payload_preferences_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_migrations\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`name\` text,
    \`batch\` numeric,
    \`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
    \`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_migrations_updated_at_idx\` ON \`payload_migrations\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_migrations_created_at_idx\` ON \`payload_migrations\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`site_settings\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`site_name\` text NOT NULL,
    \`default_seo_title\` text,
    \`default_seo_description\` text,
    \`default_seo_og_image_id\` integer,
    \`analytics_id\` text,
    \`accepting_new_matters\` integer DEFAULT true,
    \`updated_at\` text,
    \`created_at\` text,
    FOREIGN KEY (\`default_seo_og_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`site_settings_default_seo_default_seo_og_image_idx\` ON \`site_settings\` (\`default_seo_og_image_id\`);`)
  await db.run(sql`CREATE TABLE \`profile\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`name\` text NOT NULL,
    \`title\` text,
    \`tagline\` text,
    \`years_experience\` numeric,
    \`cases_handled\` numeric,
    \`countries_served\` numeric,
    \`international_cases\` numeric,
    \`portrait_id\` integer,
    \`email\` text,
    \`phone\` text,
    \`whatsapp\` text,
    \`updated_at\` text,
    \`created_at\` text,
    FOREIGN KEY (\`portrait_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`profile_portrait_idx\` ON \`profile\` (\`portrait_id\`);`)
  await db.run(sql`CREATE TABLE \`header_navigation\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`label\` text NOT NULL,
    \`link\` text NOT NULL,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`header\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`header_navigation_order_idx\` ON \`header_navigation\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`header_navigation_parent_id_idx\` ON \`header_navigation\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`header\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`logo_id\` integer,
    \`cta_text\` text DEFAULT 'Schedule a Call',
    \`cta_link\` text DEFAULT '/contact',
    \`updated_at\` text,
    \`created_at\` text,
    FOREIGN KEY (\`logo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`header_logo_idx\` ON \`header\` (\`logo_id\`);`)
  await db.run(sql`CREATE TABLE \`footer_ecosystem_links\` (
    \`_order\` integer NOT NULL,
    \`_parent_id\` integer NOT NULL,
    \`id\` text PRIMARY KEY NOT NULL,
    \`label\` text NOT NULL,
    \`url\` text NOT NULL,
    \`description\` text,
    FOREIGN KEY (\`_parent_id\`) REFERENCES \`footer\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`footer_ecosystem_links_order_idx\` ON \`footer_ecosystem_links\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`footer_ecosystem_links_parent_id_idx\` ON \`footer_ecosystem_links\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`footer\` (
    \`id\` integer PRIMARY KEY NOT NULL,
    \`description\` text,
    \`address1\` text,
    \`address2\` text,
    \`copyright\` text,
    \`updated_at\` text,
    \`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`users_sessions\`;`)
  await db.run(sql`DROP TABLE \`users\`;`)
  await db.run(sql`DROP TABLE \`contact_submissions\`;`)
  await db.run(sql`DROP TABLE \`media\`;`)
  await db.run(sql`DROP TABLE \`pages\`;`)
  await db.run(sql`DROP TABLE \`practice_areas_key_services\`;`)
  await db.run(sql`DROP TABLE \`practice_areas_faq\`;`)
  await db.run(sql`DROP TABLE \`practice_areas\`;`)
  await db.run(sql`DROP TABLE \`practice_areas_rels\`;`)
  await db.run(sql`DROP TABLE \`experience\`;`)
  await db.run(sql`DROP TABLE \`insights_tags\`;`)
  await db.run(sql`DROP TABLE \`insights\`;`)
  await db.run(sql`DROP TABLE \`faq_pages_questions\`;`)
  await db.run(sql`DROP TABLE \`faq_pages\`;`)
  await db.run(sql`DROP TABLE \`nationality_guides_key_topics\`;`)
  await db.run(sql`DROP TABLE \`nationality_guides\`;`)
  await db.run(sql`DROP TABLE \`nationality_guides_rels\`;`)
  await db.run(sql`DROP TABLE \`legal_guides\`;`)
  await db.run(sql`DROP TABLE \`legal_guides_rels\`;`)
  await db.run(sql`DROP TABLE \`credentials\`;`)
  await db.run(sql`DROP TABLE \`testimonials\`;`)
  await db.run(sql`DROP TABLE \`payload_kv\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_migrations\`;`)
  await db.run(sql`DROP TABLE \`site_settings\`;`)
  await db.run(sql`DROP TABLE \`profile\`;`)
  await db.run(sql`DROP TABLE \`header_navigation\`;`)
  await db.run(sql`DROP TABLE \`header\`;`)
  await db.run(sql`DROP TABLE \`footer_ecosystem_links\`;`)
  await db.run(sql`DROP TABLE \`footer\`;`)
}
