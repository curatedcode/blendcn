import {
	MonitorIcon,
	MoonIcon,
	Settings2Icon,
	SmartphoneIcon,
	SquareMousePointerIcon,
	SunIcon,
	TabletIcon,
} from "lucide-react";
import * as React from "react";
import {
	SegmentedControl,
	SegmentedControlButton,
	SegmentedControlMotion,
} from "#/components/segmented-control";
import { useTheme } from "#/components/theme-provider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { Toggle } from "#/components/ui/toggle";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";

type View = "application" | "components" | "typography";
type Application =
	| "analytics"
	| "project-management"
	| "settings"
	| "authentication"
	| "e-commerce";
type Device = "mobile" | "tablet" | "desktop";
export type InspectorDetails = {
	name: string;
	component: React.Component;
	variant?: string;
	states?: string[];
	colors: {
		name: string;
		variable: string;
		value: string;
	}[];
	textContrast: { value: string; pass: boolean };
};

export function Studio() {
	const { resolvedTheme, setTheme } = useTheme();

	const [_view, setView] = React.useState<View>("application");
	const [_application, _setApplication] =
		React.useState<Application>("analytics");
	const [device, setDevice] = React.useState<Device>("desktop");
	const [_showInspectPanel, setShowInspectPanel] = React.useState(false);
	const [_inspectPanelDetails, _setInspectPanelDetails] = React.useState<{
		show: boolean;
		details: InspectorDetails | null;
	}>({ show: false, details: null });
	const [_showCustomizePanel, setShowCustomizePanel] = React.useState(false);

	return (
		<div className="w-full max-w-desktop rounded-md border bg-background">
			<div className="flex justify-between border-b px-2 py-1">
				<Tabs>
					<TabsList variant={"line"}>
						<TabsTrigger
							value="applications"
							onClick={() => setView("application")}
						>
							Applications
						</TabsTrigger>
						<TabsTrigger
							value="components"
							onClick={() => setView("components")}
						>
							Components
						</TabsTrigger>
						<TabsTrigger
							value="typography"
							onClick={() => setView("typography")}
						>
							Typography
						</TabsTrigger>
					</TabsList>
					<TabsContent value="applications">Applications</TabsContent>
					<TabsContent value="components">Components</TabsContent>
					<TabsContent value="typography">Typography</TabsContent>
				</Tabs>
				<SegmentedControl className="grid-cols-3">
					<SegmentedControlMotion
						animate={{
							x: device === "desktop" ? 0 : device === "tablet" ? 48 : 96,
						}}
					/>
					<Tooltip>
						<TooltipTrigger
							render={
								<SegmentedControlButton onClick={() => setDevice("desktop")}>
									<MonitorIcon className="size-4" />
								</SegmentedControlButton>
							}
						/>
						<TooltipContent side="bottom">Desktop</TooltipContent>
					</Tooltip>
					<Tooltip>
						<TooltipTrigger
							render={
								<SegmentedControlButton onClick={() => setDevice("tablet")}>
									<TabletIcon className="size-4" />
								</SegmentedControlButton>
							}
						/>
						<TooltipContent side="bottom">Tablet</TooltipContent>
					</Tooltip>
					<Tooltip>
						<TooltipTrigger
							render={
								<SegmentedControlButton onClick={() => setDevice("mobile")}>
									<SmartphoneIcon className="size-4" />
								</SegmentedControlButton>
							}
						/>
						<TooltipContent side="bottom">Mobile</TooltipContent>
					</Tooltip>
				</SegmentedControl>
				{/* could switch out for toggle component if this doesn't look good */}
				<SegmentedControl className="grid-cols-2">
					<SegmentedControlMotion />
					<Tooltip>
						<TooltipTrigger
							render={
								<SegmentedControlButton
									onClick={() => setTheme("light")}
									data-active={resolvedTheme === "light" ? true : undefined}
								>
									<SunIcon className="size-4" />
								</SegmentedControlButton>
							}
						/>
						<TooltipContent side="bottom">Light</TooltipContent>
					</Tooltip>
					<Tooltip>
						<TooltipTrigger
							render={
								<SegmentedControlButton
									onClick={() => setTheme("dark")}
									data-active={resolvedTheme === "dark" ? true : undefined}
								>
									<MoonIcon className="size-4" />
								</SegmentedControlButton>
							}
						/>
						<TooltipContent side="bottom">Dark</TooltipContent>
					</Tooltip>
				</SegmentedControl>
				<div className="flex gap-3">
					<Toggle onClick={() => setShowInspectPanel((v) => !v)}>
						<SquareMousePointerIcon className="size-4" />
						Inspect
					</Toggle>
					<Toggle onClick={() => setShowCustomizePanel((v) => !v)}>
						<Settings2Icon className="size-4" />
						Customize
					</Toggle>
				</div>
			</div>
		</div>
	);
}
