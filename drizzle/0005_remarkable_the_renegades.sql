PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_repair_tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_order_id` integer NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`team_id` integer,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`repair_order_id`) REFERENCES `repair_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`team_id`) REFERENCES `repair_teams`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_repair_tasks`("id", "repair_order_id", "title", "description", "team_id", "status", "created_at", "updated_at") SELECT "id", "repair_order_id", "title", "description", "team_id", "status", "created_at", "updated_at" FROM `repair_tasks`;--> statement-breakpoint
DROP TABLE `repair_tasks`;--> statement-breakpoint
ALTER TABLE `__new_repair_tasks` RENAME TO `repair_tasks`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_repair_task_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_task_id` integer NOT NULL,
	`material_id` integer,
	`material_name` text NOT NULL,
	`quantity_required` integer NOT NULL,
	`quantity_used` integer DEFAULT 0 NOT NULL,
	`price` real,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`repair_task_id`) REFERENCES `repair_tasks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_repair_task_materials`("id", "repair_task_id", "material_id", "material_name", "quantity_required", "quantity_used", "price", "created_at", "updated_at") SELECT "id", "repair_task_id", "material_id", "material_name", "quantity_required", "quantity_used", "price", "created_at", "updated_at" FROM `repair_task_materials`;--> statement-breakpoint
DROP TABLE `repair_task_materials`;--> statement-breakpoint
ALTER TABLE `__new_repair_task_materials` RENAME TO `repair_task_materials`;--> statement-breakpoint
ALTER TABLE `materials` ADD `is_active` integer DEFAULT true NOT NULL;