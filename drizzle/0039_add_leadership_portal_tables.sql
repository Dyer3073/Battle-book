CREATE TABLE `lp_units` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`branch` text DEFAULT '' NOT NULL,
	`battalion` text DEFAULT '' NOT NULL,
	`company` text DEFAULT '' NOT NULL,
	`platoon` text DEFAULT '' NOT NULL,
	`join_code` text NOT NULL,
	`leader_invite_code` text NOT NULL,
	`claimed_by_profile_id` integer NOT NULL,
	`board_duty_phone` text DEFAULT '' NOT NULL,
	`board_chain_of_command` text DEFAULT '' NOT NULL,
	`board_formation_defaults` text DEFAULT '' NOT NULL,
	`board_links_json` text DEFAULT '[]' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`display_name` text DEFAULT '' NOT NULL,
	`rank` text DEFAULT '' NOT NULL,
	`role` text DEFAULT 'member' NOT NULL,
	`platoon` text DEFAULT '' NOT NULL,
	`squad` text DEFAULT '' NOT NULL,
	`fire_team` text DEFAULT '' NOT NULL,
	`sponsor_profile_id` integer,
	`joined_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_broadcasts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`author_profile_id` integer NOT NULL,
	`author_name` text DEFAULT '' NOT NULL,
	`audience` text NOT NULL,
	`platoon` text DEFAULT '' NOT NULL,
	`title` text DEFAULT '' NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`ack_required` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_broadcast_acks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`broadcast_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_chat_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer,
	`room_kind` text NOT NULL,
	`room_key` text DEFAULT '' NOT NULL,
	`cross_room_id` integer,
	`author_profile_id` integer NOT NULL,
	`author_name` text DEFAULT '' NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_cross_rooms` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`code` text NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`created_by_profile_id` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_cross_room_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`room_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`joined_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`created_by_profile_id` integer NOT NULL,
	`title` text NOT NULL,
	`date_text` text DEFAULT '' NOT NULL,
	`time_text` text DEFAULT '' NOT NULL,
	`location` text DEFAULT '' NOT NULL,
	`uniform` text DEFAULT '' NOT NULL,
	`bring` text DEFAULT '' NOT NULL,
	`cost_text` text DEFAULT '' NOT NULL,
	`family_event` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_event_rsvps` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`member_count` integer DEFAULT 1 NOT NULL,
	`family_count` integer DEFAULT 0 NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_musters` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`label` text DEFAULT '' NOT NULL,
	`scope_label` text DEFAULT '' NOT NULL,
	`taken_by_profile_id` integer NOT NULL,
	`taken_by_name` text DEFAULT '' NOT NULL,
	`shared_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_muster_marks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`muster_id` integer NOT NULL,
	`member_profile_id` integer NOT NULL,
	`member_name` text DEFAULT '' NOT NULL,
	`status` text NOT NULL,
	`note` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_polls` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`author_profile_id` integer NOT NULL,
	`author_name` text DEFAULT '' NOT NULL,
	`kind` text NOT NULL,
	`question` text NOT NULL,
	`options_json` text DEFAULT '[]' NOT NULL,
	`closed` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_poll_responses` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`poll_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`choice_index` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_taskings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`author_profile_id` integer NOT NULL,
	`author_name` text DEFAULT '' NOT NULL,
	`title` text NOT NULL,
	`where_text` text DEFAULT '' NOT NULL,
	`report_to` text DEFAULT '' NOT NULL,
	`what_text` text DEFAULT '' NOT NULL,
	`bring_text` text DEFAULT '' NOT NULL,
	`when_text` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_tasking_targets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tasking_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`ack_at` integer
);
--> statement-breakpoint
CREATE TABLE `lp_listings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`author_profile_id` integer NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`price_cents` integer DEFAULT 0 NOT NULL,
	`options_json` text DEFAULT '[]' NOT NULL,
	`deadline_text` text DEFAULT '' NOT NULL,
	`collector_profile_id` integer NOT NULL,
	`collector_name` text DEFAULT '' NOT NULL,
	`cash_app_handle` text DEFAULT '' NOT NULL,
	`paypal_handle` text DEFAULT '' NOT NULL,
	`venmo_handle` text DEFAULT '' NOT NULL,
	`closed` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_claims` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`listing_id` integer NOT NULL,
	`profile_id` integer NOT NULL,
	`member_name` text DEFAULT '' NOT NULL,
	`option_text` text DEFAULT '' NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`pay_method` text DEFAULT 'undecided' NOT NULL,
	`state` text DEFAULT 'claimed' NOT NULL,
	`amount_cents` integer,
	`sent_at` integer,
	`confirmed_at` integer,
	`confirmed_by_profile_id` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `lp_passdown` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`unit_id` integer NOT NULL,
	`author_profile_id` integer NOT NULL,
	`author_name` text DEFAULT '' NOT NULL,
	`body` text NOT NULL,
	`created_at` integer NOT NULL
);
