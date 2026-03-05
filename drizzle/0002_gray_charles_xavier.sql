CREATE TABLE `repair_task_materials` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_task_id` integer NOT NULL,
	`material_id` integer NOT NULL,
	`quantity` integer NOT NULL,
	`price` real,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`repair_task_id`) REFERENCES `repair_tasks`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`material_id`) REFERENCES `materials`(`id`) ON UPDATE no action ON DELETE no action
);
