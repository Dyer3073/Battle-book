ALTER TABLE `runs` ADD COLUMN `pack_weight_lbs` real;
--> statement-breakpoint
CREATE TABLE `card_checks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`code` text NOT NULL,
	`challenger_profile_id` integer NOT NULL,
	`challenger_name` text DEFAULT '' NOT NULL,
	`card_id` text NOT NULL,
	`card_name` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`expires_at` integer NOT NULL,
	`resolved_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `card_check_players` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`check_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`display_name` text DEFAULT '' NOT NULL,
	`owns_digital` integer DEFAULT 0 NOT NULL,
	`attested_physical` integer DEFAULT 0 NOT NULL,
	`joined_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `card_check_debts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`check_id` integer NOT NULL,
	`card_id` text NOT NULL,
	`card_name` text DEFAULT '' NOT NULL,
	`challenger_name` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'owed' NOT NULL,
	`task_id` text,
	`paid_how` text DEFAULT '' NOT NULL,
	`paid_at` integer,
	`created_at` integer NOT NULL
);
