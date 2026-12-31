import { InfoIcon } from "lucide-react";
import { useColorContext } from "#/components/color-context";
import { ColorTextField } from "#/components/color-field/color-text-field";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "#/components/ui/hover-card";
import { Label } from "#/components/ui/label";
import { Switch } from "#/components/ui/switch";

export function ColorPickerSection() {
	const {
		preserveBrandColor,
		setPreserveBrandColor,
		accentValue,
		setAccentValue,
		grayValue,
		setGrayValue,
		bgValue,
		setBgValue,
	} = useColorContext();

	return (
		<div className="flex flex-col gap-3">
			<div className="flex max-w-lg flex-col gap-8 xs:flex-row xs:gap-3">
				<div className="relative flex flex-col gap-2">
					<Label htmlFor="accent" className="absolute -top-5 ml-1">
						Accent
					</Label>
					<ColorTextField
						id="accent"
						value={accentValue}
						onValueChange={setAccentValue}
					/>
				</div>
				<div className="relative flex flex-col gap-2">
					<Label htmlFor="gray" className="absolute -top-5 ml-1">
						Gray
					</Label>
					<ColorTextField
						id="gray"
						value={grayValue}
						onValueChange={setGrayValue}
					/>
				</div>
				<div className="relative flex flex-col gap-2">
					<Label htmlFor="background" className="absolute -top-5 ml-1">
						Background
					</Label>
					<ColorTextField
						id="background"
						value={bgValue}
						onValueChange={setBgValue}
					/>
				</div>
			</div>
			<div className="flex max-w-xl items-center gap-3 pl-1">
				<Switch
					id="preserve-brand"
					checked={preserveBrandColor}
					onCheckedChange={setPreserveBrandColor}
					aria-describedby="brand-hint"
				/>
				<div className="flex gap-2">
					<Label htmlFor="preserve-brand">Preserve accent</Label>
					<HoverCard>
						<HoverCardTrigger delay={150}>
							<span className="sr-only">Learn more</span>
							<InfoIcon className="size-4 text-primary" />
						</HoverCardTrigger>
						<HoverCardContent side="right">
							<p className="text-xs text-muted-foreground" id="brand-hint">
								Keep your chosen accent color on primary actions for a more
								vibrant look.
							</p>
						</HoverCardContent>
					</HoverCard>
				</div>
			</div>
		</div>
	);
}
