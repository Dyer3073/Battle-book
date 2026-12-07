ALTER TABLE `shop_orders` ADD COLUMN `charity_id` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `shop_orders` ADD COLUMN `donation_cents` integer DEFAULT 0 NOT NULL;
