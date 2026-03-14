PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_repair_orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vehicle_id` integer NOT NULL,
	`received_by` text,
	`delivered_by` text,
	`initial_condition` text,
	`repair_reason` text,
	`status` text DEFAULT 'pending',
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
PRAGMA foreign_keys=ON;