ALTER TABLE `contributions` ADD `submitter_profile_id` integer;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `submitter_display_name` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `submitter_rank` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `submitter_branch` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `submitter_job_code` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `submitted_title` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `submitted_body` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `submitted_source_url` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `review_reason` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `contributions` ADD `reviewed_by_credential_id` integer;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `queue_state` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `priority` text DEFAULT 'normal' NOT NULL;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `category` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `related_type` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `related_id` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `resolution_note` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `resolved_at` integer;
--> statement-breakpoint
ALTER TABLE `feedback` ADD `resolved_by_credential_id` integer;
--> statement-breakpoint
ALTER TABLE `war_stories` ADD `reviewed_by_credential_id` integer;
--> statement-breakpoint
ALTER TABLE `wall_of_honor` ADD `reviewed_by_credential_id` integer;
--> statement-breakpoint
ALTER TABLE `mentors` ADD `reviewed_by_credential_id` integer;
--> statement-breakpoint
ALTER TABLE `people_listings` ADD `reviewed_by_credential_id` integer;
--> statement-breakpoint
ALTER TABLE `spouse_listings` ADD `reviewed_by_credential_id` integer;
--> statement-breakpoint
CREATE TABLE `creator_credentials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`owner_profile_id` integer NOT NULL,
	`display_name` text DEFAULT '' NOT NULL,
	`role_label` text DEFAULT 'Creator' NOT NULL,
	`avatar_ref` text DEFAULT '' NOT NULL,
	`code_hash` text NOT NULL,
	`hash_algorithm` text DEFAULT 'scrypt' NOT NULL,
	`code_changed_at` integer NOT NULL,
	`last_login_at` integer,
	`failed_attempt_count` integer DEFAULT 0 NOT NULL,
	`locked_until` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `creator_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`credential_id` integer NOT NULL,
	`token_hash` text NOT NULL,
	`device_label` text DEFAULT '' NOT NULL,
	`user_agent_hash` text DEFAULT '' NOT NULL,
	`ip_hash` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	`revoked_at` integer,
	`revoke_reason` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `creator_login_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`credential_id` integer,
	`success` integer DEFAULT 0 NOT NULL,
	`ip_hash` text DEFAULT '' NOT NULL,
	`device_hash` text DEFAULT '' NOT NULL,
	`lockout_until` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `moderation_reports` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`target_profile_id` integer,
	`reporter_profile_id` integer NOT NULL,
	`reporter_display_name` text DEFAULT '' NOT NULL,
	`reason` text NOT NULL,
	`details` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`decision_reason` text DEFAULT '' NOT NULL,
	`decision_note_to_reporter` text,
	`decided_by_credential_id` integer,
	`decided_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `feedback_responses` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`feedback_id` integer NOT NULL,
	`author_type` text NOT NULL,
	`author_profile_id` integer,
	`author_credential_id` integer,
	`body` text NOT NULL,
	`member_visible` integer DEFAULT 1 NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `creator_member_notices` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`recipient_profile_id` integer NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`related_type` text DEFAULT '' NOT NULL,
	`related_id` text DEFAULT '' NOT NULL,
	`read_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `creator_announcements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`tone` text DEFAULT 'info' NOT NULL,
	`active` integer DEFAULT 0 NOT NULL,
	`starts_at` integer,
	`ends_at` integer,
	`created_by_credential_id` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `creator_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value_json` text DEFAULT '{}' NOT NULL,
	`updated_by_credential_id` integer,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `creator_audit_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`credential_id` integer,
	`actor_profile_id` integer,
	`action` text NOT NULL,
	`target_type` text DEFAULT '' NOT NULL,
	`target_id` text DEFAULT '' NOT NULL,
	`before_json` text DEFAULT '' NOT NULL,
	`after_json` text DEFAULT '' NOT NULL,
	`reason` text DEFAULT '' NOT NULL,
	`ip_hash` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL
);
