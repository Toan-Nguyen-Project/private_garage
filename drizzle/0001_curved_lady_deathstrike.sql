CREATE TABLE `repair_orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vehicle_id` integer NOT NULL,
	`entry_time` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`exit_time` integer,
	`status` text NOT NULL,
	`reason` text NOT NULL,
	`initial_condition` text NOT NULL,
	`final_condition` text,
	`entry_commander` text NOT NULL,
	`entry_deliverer` text NOT NULL,
	`exit_commander` text,
	`exit_receiver` text,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `repair_tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`repair_order_id` integer NOT NULL,
	`team_id` integer,
	`title` text NOT NULL,
	`description` text,
	`status` text NOT NULL,
	`started_at` integer,
	`finished_at` integer,
	FOREIGN KEY (`repair_order_id`) REFERENCES `repair_orders`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`team_id`) REFERENCES `repair_teams`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `repair_teams` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`leader_id` integer,
	`description` text,
	`created_at` integer DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE `team_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`team_id` integer NOT NULL,
	`name` text NOT NULL,
	`rank` text,
	`role` text,
	FOREIGN KEY (`team_id`) REFERENCES `repair_teams`(`id`) ON UPDATE no action ON DELETE no action
);
