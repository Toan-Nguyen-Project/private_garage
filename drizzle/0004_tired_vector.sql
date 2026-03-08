PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`unit` text NOT NULL,
	`quantity` integer DEFAULT 0 NOT NULL,
	`price` real NOT NULL,
	`source` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_materials`("id", "name", "unit", "quantity", "price", "source", "created_at", "updated_at") SELECT "id", "name", "unit", "quantity", "price", "source", "created_at", "updated_at" FROM `materials`;--> statement-breakpoint
DROP TABLE `materials`;--> statement-breakpoint
ALTER TABLE `__new_materials` RENAME TO `materials`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `materials_name_unique` ON `materials` (`name`);--> statement-breakpoint
CREATE TABLE `__new_repair_orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vehicle_id` integer NOT NULL,
	`entry_time` integer NOT NULL,
	`exit_time` integer,
	`status` text DEFAULT 'pending' NOT NULL,
	`reason` text DEFAULT 'repair' NOT NULL,
	`initial_condition` text NOT NULL,
	`final_condition` text,
	`entry_commander` text NOT NULL,
	`entry_deliverer` text NOT NULL,
	`exit_commander` text,
	`exit_receiver` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_repair_orders`("id", "vehicle_id", "entry_time", "exit_time", "status", "reason", "initial_condition", "final_condition", "entry_commander", "entry_deliverer", "exit_commander", "exit_receiver", "created_at", "updated_at") SELECT "id", "vehicle_id", "entry_time", "exit_time", "status", "reason", "initial_condition", "final_condition", "entry_commander", "entry_deliverer", "exit_commander", "exit_receiver", "created_at", "updated_at" FROM `repair_orders`;--> statement-breakpoint
DROP TABLE `repair_orders`;--> statement-breakpoint
ALTER TABLE `__new_repair_orders` RENAME TO `repair_orders`;--> statement-breakpoint
CREATE TABLE `__new_repair_task_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_task_id` integer NOT NULL,
	`material_id` integer NOT NULL,
	`quantity` integer NOT NULL,
	`price` real,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`repair_task_id`) REFERENCES `repair_tasks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_repair_task_materials`("id", "repair_task_id", "material_id", "quantity", "price", "created_at", "updated_at") SELECT "id", "repair_task_id", "material_id", "quantity", "price", "created_at", "updated_at" FROM `repair_task_materials`;--> statement-breakpoint
DROP TABLE `repair_task_materials`;--> statement-breakpoint
ALTER TABLE `__new_repair_task_materials` RENAME TO `repair_task_materials`;--> statement-breakpoint
CREATE TABLE `__new_repair_teams` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`leader_id` integer,
	`description` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`leader_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_repair_teams`("id", "name", "leader_id", "description", "created_at", "updated_at") SELECT "id", "name", "leader_id", "description", "created_at", "updated_at" FROM `repair_teams`;--> statement-breakpoint
DROP TABLE `repair_teams`;--> statement-breakpoint
ALTER TABLE `__new_repair_teams` RENAME TO `repair_teams`;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text NOT NULL,
	`password` text NOT NULL,
	`full_name` text NOT NULL,
	`rank` text,
	`role` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`("id", "username", "password", "full_name", "rank", "role", "created_at", "updated_at") SELECT "id", "username", "password", "full_name", "rank", "role", "created_at", "updated_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);--> statement-breakpoint
CREATE TABLE `__new_vehicles` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`license_plate` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`unit_name` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_vehicles`("id", "license_plate", "vehicle_type", "unit_name", "created_at", "updated_at") SELECT "id", "license_plate", "vehicle_type", "unit_name", "created_at", "updated_at" FROM `vehicles`;--> statement-breakpoint
DROP TABLE `vehicles`;--> statement-breakpoint
ALTER TABLE `__new_vehicles` RENAME TO `vehicles`;--> statement-breakpoint
CREATE UNIQUE INDEX `vehicles_license_plate_unique` ON `vehicles` (`license_plate`);--> statement-breakpoint
ALTER TABLE `repair_tasks` ADD `created_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `repair_tasks` ADD `updated_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `team_members` ADD `created_at` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `team_members` ADD `updated_at` integer NOT NULL;