CREATE TABLE `saved_test_routes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`label` text NOT NULL,
	`event_label` text DEFAULT '' NOT NULL,
	`mode` text DEFAULT 'out-and-back' NOT NULL,
	`target_distance_m` real NOT NULL,
	`distance_m` real NOT NULL,
	`start_lat` real NOT NULL,
	`start_lon` real NOT NULL,
	`route_json` text DEFAULT '{}' NOT NULL,
	`safety_json` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
