ALTER TABLE `repair_orders` ADD `sender_person` text;--> statement-breakpoint
ALTER TABLE `repair_orders` ADD `notes` text;--> statement-breakpoint
ALTER TABLE `repair_orders` DROP COLUMN `finish_time`;--> statement-breakpoint
ALTER TABLE `repair_team_assignments` DROP COLUMN `work_start`;--> statement-breakpoint
ALTER TABLE `repair_team_assignments` DROP COLUMN `work_end`;--> statement-breakpoint
ALTER TABLE `repair_team_assignments` DROP COLUMN `technical_note`;