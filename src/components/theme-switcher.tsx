import { MoonStarIcon, SunIcon } from "lucide-react";
import * as React from "react";
import {
	SegmentedControl,
	SegmentedControlButton,
	SegmentedControlMotion,
} from "#/components/segmented-control";
import { useTheme } from "#/components/theme-provider";

export function ThemeSwitcher() {
	const { resolvedTheme, setTheme } = useTheme();

	const theme = React.useMemo(() => {
		if (resolvedTheme === "dark") return "dark";
		return "light";
	}, [resolvedTheme]);

	return (
		<SegmentedControl className="w-32 grid-cols-2">
			<SegmentedControlMotion
				animate={{ x: theme === "dark" ? 62 : 0 }}
				className="w-16"
			/>
			<SegmentedControlButton
				onClick={() => setTheme("light")}
				data-active={theme === "light" ? true : undefined}
			>
				<span className="sr-only">Light</span>
				<SunIcon className="size-4 text-foreground/50 transition-colors group-data-active/segmented-button:text-foreground" />
			</SegmentedControlButton>
			<SegmentedControlButton
				onClick={() => setTheme("dark")}
				data-active={theme === "dark" ? true : undefined}
			>
				<span className="sr-only">Dark</span>
				<MoonStarIcon className="size-4 text-foreground/50 transition-colors group-data-active/segmented-button:text-foreground" />
			</SegmentedControlButton>
		</SegmentedControl>
	);
}
