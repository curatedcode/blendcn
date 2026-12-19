import { useColorContext } from "#/components/color-context";
import { ColorTextField } from "#/components/color-field/color-text-field";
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
		<>
			<div className="flex max-w-xl flex-col gap-3 xs:flex-row">
				<div className="flex flex-col gap-2">
					<Label htmlFor="accent" className="ml-1">
						Accent
					</Label>
					<ColorTextField
						id="accent"
						value={accentValue}
						onValueChange={setAccentValue}
					/>
				</div>
				<div className="flex flex-col gap-2">
					<Label htmlFor="gray" className="ml-1">
						Gray
					</Label>
					<ColorTextField
						id="gray"
						value={grayValue}
						onValueChange={setGrayValue}
					/>
				</div>
				<div className="flex flex-col gap-2">
					<Label htmlFor="background" className="ml-1">
						Background
					</Label>
					<ColorTextField
						id="background"
						value={bgValue}
						onValueChange={setBgValue}
					/>
				</div>
			</div>
			<div className="flex max-w-xl items-center gap-3">
				<Switch
					id="preserve-brand"
					checked={preserveBrandColor}
					onCheckedChange={setPreserveBrandColor}
					aria-describedby="brand-hint"
				/>
				<div className="space-y-1">
					<Label htmlFor="preserve-brand">Preserve accent color</Label>
					<p className="text-xs text-muted-foreground" id="brand-hint">
						Keep your chosen accent color on primary actions for a more vibrant
						look.
					</p>
				</div>
			</div>
		</>
	);
}
