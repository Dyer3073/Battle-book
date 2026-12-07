CREATE TABLE `member_cosmetics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`cosmetic_id` text NOT NULL,
	`source` text DEFAULT 'order' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `member_cosmetics_profile_cosmetic` ON `member_cosmetics` (`profile_id`, `cosmetic_id`);
--> statement-breakpoint
CREATE TABLE `member_extras_state` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`equipped_frame_id` text DEFAULT '' NOT NULL,
	`equipped_banner_id` text DEFAULT '' NOT NULL,
	`equipped_plate_id` text DEFAULT '' NOT NULL,
	`equipped_theme_id` text DEFAULT '' NOT NULL,
	`supporter_until` integer,
	`early_access` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `member_extras_state_profile` ON `member_extras_state` (`profile_id`);
--> statement-breakpoint
CREATE TABLE `member_digital_cards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`card_id` text NOT NULL,
	`order_id` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `member_digital_cards_profile` ON `member_digital_cards` (`profile_id`);
