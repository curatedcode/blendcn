import { cn } from "cn";
import { motion } from "motion/react";
import type * as React from "react";

export function SegmentedControlButton({
	className,
	...props
}: React.ComponentProps<"button">) {
	return (
		<button
			type="button"
			className={cn(
				"group/segmented-button z-1 flex h-full items-center justify-center rounded-md outline-transparent transition-colors outline-none hover:not-data-active:bg-border focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
				className,
			)}
			{...props}
		/>
	);
}

export function SegmentedControlMotion({
	className,
	transition,
	...props
}: React.ComponentProps<typeof motion.div>) {
	return (
		<motion.div
			initial={false}
			transition={{
				type: "tween",
				duration: 0.1,
				...transition,
			}}
			className={cn(
				"absolute top-0 left-0 h-full rounded-md border border-border/50 bg-background dark:border-input/50 dark:bg-input/30",
				className,
			)}
			{...props}
		/>
	);
}

export function SegmentedControl({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"group/segmented relative grid h-9 items-center gap-1 rounded-md border bg-muted text-sm font-medium shadow-xs transition-colors dark:border-input",
				className,
			)}
			{...props}
		/>
	);
}
