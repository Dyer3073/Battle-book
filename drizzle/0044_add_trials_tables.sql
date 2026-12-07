ALTER TABLE `runs` ADD COLUMN `kind` text DEFAULT 'run' NOT NULL;
--> statement-breakpoint
CREATE TABLE `trial_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`trial_id` text NOT NULL,
	`division_id` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`started_at` integer NOT NULL,
	`window_ends_at` integer,
	`payload_json` text DEFAULT '{}' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `trial_completions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`trial_id` text NOT NULL,
	`division_id` text NOT NULL,
	`ribbon_name` text DEFAULT '' NOT NULL,
	`rarity` text NOT NULL,
	`verification_tier` text NOT NULL,
	`proof_label` text DEFAULT '' NOT NULL,
	`gauntlet_bonus` real DEFAULT 0 NOT NULL,
	`team` integer DEFAULT 0 NOT NULL,
	`detail_json` text DEFAULT '{}' NOT NULL,
	`completed_at` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `trial_journal_entries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`attempt_id` integer NOT NULL,
	`day_index` integer NOT NULL,
	`local_day` text NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `trial_pt_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`local_day` text NOT NULL,
	`minutes` integer NOT NULL,
	`kind` text DEFAULT 'workout' NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `trial_test_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`trial_id` text NOT NULL,
	`division_id` text NOT NULL,
	`payload_json` text DEFAULT '{}' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`started_at` integer NOT NULL,
	`submitted_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `trial_witness_requests` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`unit_id` integer NOT NULL,
	`trial_id` text NOT NULL,
	`division_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`detail_json` text DEFAULT '{}' NOT NULL,
	`confirmations_json` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL,
	`resolved_at` integer
);
