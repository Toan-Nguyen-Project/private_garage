CREATE TABLE `repair_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_order_id` integer NOT NULL,
	`material_id` integer NOT NULL,
	`quantity` integer NOT NULL,
	`price` integer,
	`source` text,
	FOREIGN KEY (`repair_order_id`) REFERENCES `repair_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `repair_required_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_order_id` integer NOT NULL,
	`material_id` integer NOT NULL,
	`required_quantity` integer NOT NULL,
	`status` text DEFAULT 'waiting',
	`note` text,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`repair_order_id`) REFERENCES `repair_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `repair_status_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_order_id` integer NOT NULL,
	`status` text NOT NULL,
	`changed_by` integer,
	`note` text,
	`created_at` integer,
	FOREIGN KEY (`repair_order_id`) REFERENCES `repair_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`changed_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `repair_team_assignments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_order_id` integer NOT NULL,
	`member_id` integer NOT NULL,
	`is_leader` integer DEFAULT false,
	`work_description` text,
	`work_start` integer,
	`work_end` integer,
	`technical_note` text,
	FOREIGN KEY (`repair_order_id`) REFERENCES `repair_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`member_id`) REFERENCES `repair_team_members`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `repair_team_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`rank` text,
	`position` text
);
--> statement-breakpoint
CREATE TABLE `units` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
DROP TABLE `repair_task_materials`;--> statement-breakpoint
DROP TABLE `repair_tasks`;--> statement-breakpoint
DROP TABLE `repair_teams`;--> statement-breakpoint
DROP TABLE `team_members`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
INSERT INTO `__new_materials`("id", "name", "created_at", "updated_at") SELECT "id", "name", "created_at", "updated_at" FROM `materials`;--> statement-breakpoint
DROP TABLE `materials`;--> statement-breakpoint
ALTER TABLE `__new_materials` RENAME TO `materials`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_repair_orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vehicle_id` integer NOT NULL,
	`received_by` text,
	`delivered_by` text,
	`initial_condition` text,
	`repair_reason` text,
	`status` text DEFAULT 'waiting',
	`start_time` integer,
	`finish_time` integer,
	`exit_time` integer,
	`handover_person` text,
	`receiver_person` text,
	`final_condition` text,
	`created_by` integer,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_repair_orders`("id", "vehicle_id", "received_by", "delivered_by", "initial_condition", "repair_reason", "status", "start_time", "finish_time", "exit_time", "handover_person", "receiver_person", "final_condition", "created_by", "created_at", "updated_at") SELECT "id", "vehicle_id", "received_by", "delivered_by", "initial_condition", "repair_reason", "status", "start_time", "finish_time", "exit_time", "handover_person", "receiver_person", "final_condition", "created_by", "created_at", "updated_at" FROM `repair_orders`;--> statement-breakpoint
DROP TABLE `repair_orders`;--> statement-breakpoint
ALTER TABLE `__new_repair_orders` RENAME TO `repair_orders`;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`full_name` text,
	`role` text DEFAULT 'staff',
	`created_at` integer,
	`updated_at` integer
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "username", "password_hash", "full_name", "role", "created_at", "updated_at") SELECT "id", "username", "password_hash", "full_name", "role", "created_at", "updated_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);--> statement-breakpoint
CREATE TABLE `__new_vehicles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`license_plate` text NOT NULL,
	`vehicle_type` text,
	`unit_id` integer,
	`created_at` integer,
	`updated_at` integer,
	FOREIGN KEY (`unit_id`) REFERENCES `units`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_vehicles`("id", "license_plate", "vehicle_type", "unit_id", "created_at", "updated_at") SELECT "id", "license_plate", "vehicle_type", "unit_id", "created_at", "updated_at" FROM `vehicles`;--> statement-breakpoint
DROP TABLE `vehicles`;--> statement-breakpoint
ALTER TABLE `__new_vehicles` RENAME TO `vehicles`;--> statement-breakpoint
CREATE UNIQUE INDEX `vehicles_license_plate_unique` ON `vehicles` (`license_plate`);