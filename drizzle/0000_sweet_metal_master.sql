CREATE TABLE `gallery_work` (
	`id` text PRIMARY KEY NOT NULL,
	`src` text NOT NULL,
	`title` text NOT NULL,
	`categories` text NOT NULL,
	`visible` integer DEFAULT 1 NOT NULL,
	`featured` integer DEFAULT 0 NOT NULL,
	`position` integer DEFAULT 1000 NOT NULL,
	`created_at` text NOT NULL,
	`mime` text
);
