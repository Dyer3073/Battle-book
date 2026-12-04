CREATE TABLE `runs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`started_at` integer NOT NULL,
	`duration_sec` integer NOT NULL,
	`distance_m` real NOT NULL,
	`avg_pace_sec_per_km` real,
	`route_json` text DEFAULT '[]' NOT NULL,
	`splits_json` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `run_tracker_states` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`payload_json` text DEFAULT '{}' NOT NULL,
	`updated_at` integer NOT NULL
);
