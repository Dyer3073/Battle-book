ALTER TABLE `runs` ADD COLUMN `planned_route_json` text DEFAULT '[]' NOT NULL;
--> statement-breakpoint
ALTER TABLE `runs` ADD COLUMN `destination_label` text;
--> statement-breakpoint
ALTER TABLE `runs` ADD COLUMN `planned_distance_m` real;
