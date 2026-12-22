import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-d1-sqlite'

// Atomic additive upgrade. Preserve original rows and private draft history.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  const statements = [
  "CREATE TABLE `insights_rels` (\n  \t`id` integer PRIMARY KEY NOT NULL,\n  \t`order` integer,\n  \t`parent_id` integer NOT NULL,\n  \t`path` text NOT NULL,\n  \t`insights_id` integer,\n  \t`practice_areas_id` integer,\n  \tFOREIGN KEY (`parent_id`) REFERENCES `insights`(`id`) ON UPDATE no action ON DELETE cascade,\n  \tFOREIGN KEY (`insights_id`) REFERENCES `insights`(`id`) ON UPDATE no action ON DELETE cascade,\n  \tFOREIGN KEY (`practice_areas_id`) REFERENCES `practice_areas`(`id`) ON UPDATE no action ON DELETE cascade\n  );\n  ",
  "CREATE INDEX `insights_rels_order_idx` ON `insights_rels` (`order`);",
  "CREATE INDEX `insights_rels_parent_idx` ON `insights_rels` (`parent_id`);",
  "CREATE INDEX `insights_rels_path_idx` ON `insights_rels` (`path`);",
  "CREATE INDEX `insights_rels_insights_id_idx` ON `insights_rels` (`insights_id`);",
  "CREATE INDEX `insights_rels_practice_areas_id_idx` ON `insights_rels` (`practice_areas_id`);",
  "CREATE TABLE `_insights_v_version_tags` (\n  \t`_order` integer NOT NULL,\n  \t`_parent_id` integer NOT NULL,\n  \t`id` integer PRIMARY KEY NOT NULL,\n  \t`tag` text,\n  \t`_uuid` text,\n  \tFOREIGN KEY (`_parent_id`) REFERENCES `_insights_v`(`id`) ON UPDATE no action ON DELETE cascade\n  );\n  ",
  "CREATE INDEX `_insights_v_version_tags_order_idx` ON `_insights_v_version_tags` (`_order`);",
  "CREATE INDEX `_insights_v_version_tags_parent_id_idx` ON `_insights_v_version_tags` (`_parent_id`);",
  "CREATE TABLE `_insights_v` (\n  \t`id` integer PRIMARY KEY NOT NULL,\n  \t`parent_id` integer,\n  \t`version_author_name` text,\n  \t`version_reading_time` text,\n  \t`version_legacy_image_id` text,\n  \t`version_title` text,\n  \t`version_slug` text,\n  \t`version_content` text,\n  \t`version_excerpt` text,\n  \t`version_published_date` text,\n  \t`version_category` text,\n  \t`version_practice_area_id` integer,\n  \t`version_target_audience` text,\n  \t`version_featured_image_id` integer,\n  \t`version_meta_title` text,\n  \t`version_meta_description` text,\n  \t`version_meta_image_id` integer,\n  \t`version_updated_at` text,\n  \t`version_created_at` text,\n  \t`version__status` text DEFAULT 'draft',\n  \t`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,\n  \t`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,\n  \t`latest` integer,\n  \tFOREIGN KEY (`parent_id`) REFERENCES `insights`(`id`) ON UPDATE no action ON DELETE set null,\n  \tFOREIGN KEY (`version_practice_area_id`) REFERENCES `practice_areas`(`id`) ON UPDATE no action ON DELETE set null,\n  \tFOREIGN KEY (`version_featured_image_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null,\n  \tFOREIGN KEY (`version_meta_image_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null\n  );\n  ",
  "CREATE INDEX `_insights_v_parent_idx` ON `_insights_v` (`parent_id`);",
  "CREATE INDEX `_insights_v_version_version_slug_idx` ON `_insights_v` (`version_slug`);",
  "CREATE INDEX `_insights_v_version_version_practice_area_idx` ON `_insights_v` (`version_practice_area_id`);",
  "CREATE INDEX `_insights_v_version_version_featured_image_idx` ON `_insights_v` (`version_featured_image_id`);",
  "CREATE INDEX `_insights_v_version_meta_version_meta_image_idx` ON `_insights_v` (`version_meta_image_id`);",
  "CREATE INDEX `_insights_v_version_version_updated_at_idx` ON `_insights_v` (`version_updated_at`);",
  "CREATE INDEX `_insights_v_version_version_created_at_idx` ON `_insights_v` (`version_created_at`);",
  "CREATE INDEX `_insights_v_version_version__status_idx` ON `_insights_v` (`version__status`);",
  "CREATE INDEX `_insights_v_created_at_idx` ON `_insights_v` (`created_at`);",
  "CREATE INDEX `_insights_v_updated_at_idx` ON `_insights_v` (`updated_at`);",
  "CREATE INDEX `_insights_v_latest_idx` ON `_insights_v` (`latest`);",
  "CREATE TABLE `_insights_v_rels` (\n  \t`id` integer PRIMARY KEY NOT NULL,\n  \t`order` integer,\n  \t`parent_id` integer NOT NULL,\n  \t`path` text NOT NULL,\n  \t`insights_id` integer,\n  \t`practice_areas_id` integer,\n  \tFOREIGN KEY (`parent_id`) REFERENCES `_insights_v`(`id`) ON UPDATE no action ON DELETE cascade,\n  \tFOREIGN KEY (`insights_id`) REFERENCES `insights`(`id`) ON UPDATE no action ON DELETE cascade,\n  \tFOREIGN KEY (`practice_areas_id`) REFERENCES `practice_areas`(`id`) ON UPDATE no action ON DELETE cascade\n  );\n  ",
  "CREATE INDEX `_insights_v_rels_order_idx` ON `_insights_v_rels` (`order`);",
  "CREATE INDEX `_insights_v_rels_parent_idx` ON `_insights_v_rels` (`parent_id`);",
  "CREATE INDEX `_insights_v_rels_path_idx` ON `_insights_v_rels` (`path`);",
  "CREATE INDEX `_insights_v_rels_insights_id_idx` ON `_insights_v_rels` (`insights_id`);",
  "CREATE INDEX `_insights_v_rels_practice_areas_id_idx` ON `_insights_v_rels` (`practice_areas_id`);",
  "CREATE TABLE `_legal_guides_v` (\n  \t`id` integer PRIMARY KEY NOT NULL,\n  \t`parent_id` integer,\n  \t`version_title` text,\n  \t`version_slug` text,\n  \t`version_content` text,\n  \t`version_excerpt` text,\n  \t`version_featured_image_id` integer,\n  \t`version_order` numeric,\n  \t`version_meta_title` text,\n  \t`version_meta_description` text,\n  \t`version_meta_image_id` integer,\n  \t`version_updated_at` text,\n  \t`version_created_at` text,\n  \t`version__status` text DEFAULT 'draft',\n  \t`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,\n  \t`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,\n  \t`latest` integer,\n  \tFOREIGN KEY (`parent_id`) REFERENCES `legal_guides`(`id`) ON UPDATE no action ON DELETE set null,\n  \tFOREIGN KEY (`version_featured_image_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null,\n  \tFOREIGN KEY (`version_meta_image_id`) REFERENCES `media`(`id`) ON UPDATE no action ON DELETE set null\n  );\n  ",
  "CREATE INDEX `_legal_guides_v_parent_idx` ON `_legal_guides_v` (`parent_id`);",
  "CREATE INDEX `_legal_guides_v_version_version_slug_idx` ON `_legal_guides_v` (`version_slug`);",
  "CREATE INDEX `_legal_guides_v_version_version_featured_image_idx` ON `_legal_guides_v` (`version_featured_image_id`);",
  "CREATE INDEX `_legal_guides_v_version_meta_version_meta_image_idx` ON `_legal_guides_v` (`version_meta_image_id`);",
  "CREATE INDEX `_legal_guides_v_version_version_updated_at_idx` ON `_legal_guides_v` (`version_updated_at`);",
  "CREATE INDEX `_legal_guides_v_version_version_created_at_idx` ON `_legal_guides_v` (`version_created_at`);",
  "CREATE INDEX `_legal_guides_v_version_version__status_idx` ON `_legal_guides_v` (`version__status`);",
  "CREATE INDEX `_legal_guides_v_created_at_idx` ON `_legal_guides_v` (`created_at`);",
  "CREATE INDEX `_legal_guides_v_updated_at_idx` ON `_legal_guides_v` (`updated_at`);",
  "CREATE INDEX `_legal_guides_v_latest_idx` ON `_legal_guides_v` (`latest`);",
  "CREATE TABLE `_legal_guides_v_rels` (\n  \t`id` integer PRIMARY KEY NOT NULL,\n  \t`order` integer,\n  \t`parent_id` integer NOT NULL,\n  \t`path` text NOT NULL,\n  \t`legal_guides_id` integer,\n  \tFOREIGN KEY (`parent_id`) REFERENCES `_legal_guides_v`(`id`) ON UPDATE no action ON DELETE cascade,\n  \tFOREIGN KEY (`legal_guides_id`) REFERENCES `legal_guides`(`id`) ON UPDATE no action ON DELETE cascade\n  );\n  ",
  "CREATE INDEX `_legal_guides_v_rels_order_idx` ON `_legal_guides_v_rels` (`order`);",
  "CREATE INDEX `_legal_guides_v_rels_parent_idx` ON `_legal_guides_v_rels` (`parent_id`);",
  "CREATE INDEX `_legal_guides_v_rels_path_idx` ON `_legal_guides_v_rels` (`path`);",
  "CREATE INDEX `_legal_guides_v_rels_legal_guides_id_idx` ON `_legal_guides_v_rels` (`legal_guides_id`);",
  "ALTER TABLE `insights` ADD `author_name` text;",
  "ALTER TABLE `insights` ADD `reading_time` text;",
  "ALTER TABLE `insights` ADD `legacy_image_id` text;",
  "ALTER TABLE `insights` ADD `_status` text DEFAULT 'draft';",
  "CREATE INDEX `insights__status_idx` ON `insights` (`_status`);",
  "ALTER TABLE `legal_guides` ADD `_status` text DEFAULT 'draft';",
  "CREATE INDEX `legal_guides__status_idx` ON `legal_guides` (`_status`);",
  "INSERT INTO _insights_v (parent_id, version_author_name, version_reading_time, version_legacy_image_id, version_title, version_slug, version_content, version_excerpt, version_published_date, version_category, version_practice_area_id, version_target_audience, version_featured_image_id, version_meta_title, version_meta_description, version_meta_image_id, version_updated_at, version_created_at, version__status, latest) SELECT id, author_name, reading_time, legacy_image_id, title, slug, content, excerpt, published_date, category, practice_area_id, target_audience, featured_image_id, meta_title, meta_description, meta_image_id, updated_at, created_at, _status, 1 FROM insights",
  "INSERT INTO _legal_guides_v (parent_id, version_title, version_slug, version_content, version_excerpt, version_featured_image_id, version_order, version_meta_title, version_meta_description, version_meta_image_id, version_updated_at, version_created_at, version__status, latest) SELECT id, title, slug, content, excerpt, featured_image_id, `order`, meta_title, meta_description, meta_image_id, updated_at, created_at, _status, 1 FROM legal_guides",
  "INSERT INTO _insights_v_version_tags (_order, _parent_id, tag, _uuid) SELECT a._order, v.id, a.tag, a.id FROM insights_tags a JOIN _insights_v v ON v.parent_id = a._parent_id",
  "INSERT INTO _legal_guides_v_rels (`order`, parent_id, path, legal_guides_id) SELECT r.`order`, v.id, 'version.' || r.path, r.legal_guides_id FROM legal_guides_rels r JOIN _legal_guides_v v ON v.parent_id = r.parent_id"
]
  await db.$client.batch(statements.map(statement => db.$client.prepare(statement)))
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  throw new Error('Destructive publication rollback is blocked. Use a verified backup and matching application, or a forward correction; preserve draft privacy and revision history.')
}
