import { ColorSwatch } from "#/components/theme-overview/color-swatch";
import { ThemePreview } from "#/components/theme-overview/theme-preview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";

export function ThemeOverview() {
	return (
		<Tabs defaultValue="theme" orientation="horizontal" className="gap-3">
			<div className="w-full border-b border-border">
				<TabsList variant={"line"}>
					<TabsTrigger value="theme" className="text-base">
						Theme
					</TabsTrigger>
					<TabsTrigger value="scale" className="text-base">
						Color Scales
					</TabsTrigger>
				</TabsList>
				<div className=""></div>
			</div>
			<TabsContent value="theme">
				<ThemePreview />
			</TabsContent>
			<TabsContent value="scale">
				<ColorSwatch />
			</TabsContent>
		</Tabs>
	);
}
