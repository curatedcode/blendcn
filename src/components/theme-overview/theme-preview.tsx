import { cn } from "cn";
import * as React from "react";
import { useColorContext } from "#/components/color-context";
import { formatForColorPicker } from "#/components/color-field/helpers";
import { useTheme } from "#/components/theme-provider";
import type { OutputColors } from "#/lib/colors/generate-palette-mappings";

export function ThemePreview() {
	const { resolvedTheme } = useTheme();
	const { paletteMappings } = useColorContext();

	const theme = React.useMemo(() => {
		if (resolvedTheme === "dark") {
			return paletteMappings.dark;
		}
		return paletteMappings.light;
	}, [resolvedTheme, paletteMappings]);

	return (
		<div className="flex flex-col gap-4">
			<div className="grid h-56 w-full grid-cols-2 overflow-hidden rounded-md border border-border md:grid-cols-3 md:grid-rows-2 dark:border-input">
				<Swatch
					token="primary"
					color={theme.primary}
					label="Primary"
					foreground="var(--primary-foreground)"
					className="md:row-span-2 md:border-r"
				/>
				<div className="contents md:col-span-2 md:grid">
					<div className="contents md:grid md:grid-cols-3">
						<Swatch
							token="secondary"
							color={theme.secondary}
							label="Secondary"
							foreground="var(--secondary-foreground)"
							className="border border-t-0 border-l-0"
						/>
						<Swatch
							token="muted"
							color={theme.muted}
							label="Muted"
							foreground="var(--muted-foreground)"
							className="border border-t-0 border-l-0"
						/>
						<Swatch
							token="accent"
							color={theme.accent}
							label="Accent"
							foreground="var(--accent-foreground)"
							className="border-b"
						/>
					</div>
				</div>
				<div className="contents md:col-span-2 md:grid md:grid-cols-4">
					<Swatch
						token="background"
						color={theme.background}
						label="Background"
						foreground="var(--foreground)"
						className="border-r"
					/>
					<Swatch
						token="card"
						color={theme.card}
						label="Card"
						foreground="var(--card-foreground)"
						className="border-r"
					/>
					<Swatch
						token="popover"
						color={theme.popover}
						label="Popover"
						foreground="var(--popover-foreground)"
						className="border-r"
					/>
					<Swatch
						token="destructive"
						color={theme.destructive}
						label="Destructive"
						foreground="white"
						className=""
					/>
				</div>
			</div>
			<div className="flex flex-col gap-3 px-1 md:flex-row md:justify-between">
				<div className="flex gap-3">
					<span className="text-base font-medium">Interface</span>
					<div className="mx-1 h-full w-px bg-border" />
					<div className="flex gap-3">
						<div className="flex items-center gap-1.5">
							<div
								className="size-6 rounded-md border-2 bg-background"
								style={{ borderColor: "var(--border)" }}
							/>
							<span>Border</span>
						</div>
						<div className="flex items-center gap-1.5">
							<div
								className="size-6 rounded-md border-2 bg-background"
								style={{ borderColor: "var(--input)" }}
							/>
							<span>Input</span>
						</div>
						<div className="flex items-center gap-1.5">
							<div
								className="size-6 rounded-md border-2 bg-background"
								style={{ borderColor: "var(--ring)" }}
							/>
							<span>Ring</span>
						</div>
					</div>
				</div>
				<div className="flex gap-3">
					<span className="text-base font-medium">Charts</span>
					<div className="mx-1 h-full w-px bg-border" />
					<div className="flex gap-3">
						<div
							className="size-6 rounded-md border border-transparent"
							style={{ backgroundColor: "var(--chart-1)" }}
						/>
						<div
							className="size-6 rounded-md border border-transparent"
							style={{ backgroundColor: "var(--chart-2)" }}
						/>
						<div
							className="size-6 rounded-md border border-transparent"
							style={{ backgroundColor: "var(--chart-3)" }}
						/>
						<div
							className="size-6 rounded-md border border-transparent"
							style={{ backgroundColor: "var(--chart-4)" }}
						/>
						<div
							className="size-6 rounded-md border border-transparent"
							style={{ backgroundColor: "var(--chart-5)" }}
						/>
					</div>
				</div>
			</div>
		</div>
	);
}

function Swatch({
	token,
	color,
	label,
	foreground,
	className,
}: {
	token: keyof OutputColors;
	color: string;
	label: string;
	foreground: string;
	className?: string;
}) {
	return (
		<div
			style={{
				background: `var(--${token})`,
			}}
			className={cn(
				"relative flex size-full min-w-0 items-center px-2 md:items-end md:px-3 md:py-2",
				className,
			)}
		>
			<div className="flex min-w-0 flex-col" style={{ color: foreground }}>
				<span className="text-base font-medium">{label}</span>
				<span className="font-mono italic opacity-80">
					{formatForColorPicker(color)}
				</span>
			</div>
		</div>
	);
}
