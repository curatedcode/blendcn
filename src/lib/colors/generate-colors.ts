import Color from "colorjs.io";
import { generateAlpha } from "#/lib/colors/generate-alpha";
import { generateScale } from "#/lib/colors/generate-scale";
import { generateSurfaces } from "#/lib/colors/generate-surfaces";
import { clamp, composite, lch, mapGamut } from "#/lib/colors/gamut-mapping";
import {
	black,
	white,
	foreground,
	resolveContrast,
} from "#/lib/colors/resolve-contrast";
import { serializeColor } from "#/lib/colors/serialize-colors";
import {
	twelve,
	type ColorOptions,
	type GeneratedColors,
} from "#/lib/colors/types";

export function generateColors({
	appearance,
	accent,
	gray,
	background,
	gamut = "srgb",
	hueVariation = 0,
}: ColorOptions): GeneratedColors {
	if (!Number.isFinite(hueVariation) || hueVariation < 0 || hueVariation > 1)
		throw new RangeError("hueVariation must be between 0 and 1");
	function opaque(value: string, base: Color) {
		const color = mapGamut(new Color(value), gamut);
		return color.alpha === 1 ? color : composite(color, base, gamut);
	}
	const bg = opaque(background, appearance === "light" ? white : black);
	const neutral = generateScale(
		opaque(gray, bg),
		bg,
		appearance,
		true,
		gamut,
		hueVariation,
	);
	const seed = opaque(accent, bg);
	const tones = generateScale(seed, bg, appearance, false, gamut, hueVariation);
	// Fade extreme neutrals into the chosen gray family. On a matching
	// canvas a contrasting solid keeps steps 9 and 10 usable in the sidebar.
	const [lightness, chroma] = lch(seed);
	const proximity = clamp((0.34 - Math.min(lightness, 1 - lightness)) / 0.14);
	const strength = proximity * clamp(1 - chroma / 0.045);
	if (strength > 0) {
		const weight = strength * strength * (3 - 2 * strength);
		const against = [bg, neutral[1]];
		const solid = resolveContrast(seed, against, 3.1, gamut);
		const [l, c, h] = lch(solid);
		const offset = lightness < 0.5 ? 0.07 + 0.13 * clamp(1 - l / 0.18) : -0.07;
		const hover = mapGamut(new Color("oklch", [l + offset, c, h]), gamut);
		const fallback = neutral.slice();
		fallback[8] = solid;
		fallback[9] = hover;
		for (let i = 0; i < 12; i++) {
			tones[i] = mapGamut(
				Color.mix(tones[i], fallback[i], weight, { space: "oklab" }),
				gamut,
			);
		}
	}
	return {
		gamut,
		background: serializeColor(bg),
		accentScale: twelve((i) => serializeColor(tones[i])),
		grayScale: twelve((i) => serializeColor(neutral[i])),
		accentScaleAlpha: twelve((i) => generateAlpha(tones[i], bg, gamut)),
		grayScaleAlpha: twelve((i) => generateAlpha(neutral[i], bg, gamut)),
		accentContrast: serializeColor(foreground([tones[8]])),
		...generateSurfaces(appearance, bg, neutral[1], tones[1], gamut),
		appleRed: "oklch(0.5938 0.2332 24.68)",
	};
}
