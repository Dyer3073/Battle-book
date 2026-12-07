CREATE TABLE `shop_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` integer NOT NULL,
	`status` text DEFAULT 'received' NOT NULL,
	`subtotal_cents` integer DEFAULT 0 NOT NULL,
	`shipping_cents` integer DEFAULT 0 NOT NULL,
	`tax_cents` integer DEFAULT 0 NOT NULL,
	`total_cents` integer DEFAULT 0 NOT NULL,
	`payment_state` text DEFAULT 'unpaid' NOT NULL,
	`stripe_checkout_id` text DEFAULT '' NOT NULL,
	`stripe_payment_id` text DEFAULT '' NOT NULL,
	`shipping_address_json` text DEFAULT '{}' NOT NULL,
	`events_json` text DEFAULT '[]' NOT NULL,
	`admin_notes` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `shop_order_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` text NOT NULL,
	`product_id` text NOT NULL,
	`product_title` text DEFAULT '' NOT NULL,
	`kind` text DEFAULT 'stock' NOT NULL,
	`variant_label` text DEFAULT '' NOT NULL,
	`qty` integer DEFAULT 1 NOT NULL,
	`unit_price_cents` integer DEFAULT 0 NOT NULL,
	`configuration_json` text DEFAULT '{}' NOT NULL,
	`design_json` text DEFAULT '{}' NOT NULL,
	`proof_id` integer
);
--> statement-breakpoint
CREATE TABLE `shop_proofs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_item_id` integer NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`image_refs_json` text DEFAULT '[]' NOT NULL,
	`state` text DEFAULT 'pending' NOT NULL,
	`member_note` text DEFAULT '' NOT NULL,
	`created_by` integer DEFAULT 0 NOT NULL,
	`decided_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `shop_shipments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`order_id` text NOT NULL,
	`route` text DEFAULT 'maker' NOT NULL,
	`carrier` text NOT NULL,
	`tracking_number` text NOT NULL,
	`provider_order_ref` text DEFAULT '' NOT NULL,
	`shipped_at` integer NOT NULL,
	`delivered_at` integer
);
--> statement-breakpoint
CREATE TABLE `shop_product_overrides` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`product_id` text NOT NULL,
	`price_cents` integer,
	`active` integer DEFAULT 1 NOT NULL,
	`updated_at` integer NOT NULL
);
