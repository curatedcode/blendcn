import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ColorContextProvider } from "#/components/color-context";
import { ColorPickerSection } from "#/components/color-picker-section";
import { Logo } from "#/components/logo";
import { NoiseBackdrop } from "#/components/noise-backdrop";
import { Studio } from "#/components/studio";
import { ThemeExport } from "#/components/theme-export";
import { ThemeOverview } from "#/components/theme-overview";
import { ThemeSwitcher } from "#/components/theme-switcher";
import { isFeatureEnabled } from "#/lib/utils";

export const Route = createFileRoute("/")({
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<ColorContextProvider>
			<div className="relative pb-32">
				<NoiseBackdrop />
				<div className="mx-auto min-h-screen max-w-desktop px-2 pt-20">
					<div className="flex flex-col items-center gap-16">
						<div className="mx-auto flex w-fit items-center gap-3.5">
							<Logo variant="transparent" className="size-22 md:size-24" />
							<div>
								<span className="text-2xl font-semibold md:text-3xl">
									BlendCN
								</span>
								<p className="text-sm text-muted-foreground md:text-base">
									Radix-based theme builder <br /> for shadcn/ui.
								</p>
							</div>
						</div>
						<div className="flex max-w-222 flex-col gap-6">
							<div className="flex flex-col-reverse gap-3 md:flex-row md:justify-between">
								<ColorPickerSection />
								<div className="mb-6 flex justify-between xs:mx-auto xs:gap-3 md:mx-0">
									<ThemeSwitcher />
									<ThemeExport />
								</div>
							</div>
							<ThemeOverview />
						</div>
						{/* <ColorMappingSection /> */}
					</div>
				</div>
			</div>
			<ClientOnly>
				{isFeatureEnabled("studio") && (
					<div className="px-3">
						<Studio />
					</div>
				)}
			</ClientOnly>
		</ColorContextProvider>
	);
}
