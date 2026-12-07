CREATE TABLE `member_sealed_packs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`order_id` text DEFAULT '' NOT NULL,
	`card_ids_json` text DEFAULT '[]' NOT NULL,
	`opened_at` integer,
	`created_at` integer NOT NULL
);
