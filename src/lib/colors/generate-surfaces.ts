import type Color from "colorjs.io";
import { generateAlpha } from "#/lib/colors/generate-alpha";
import { serializeColor } from "#/lib/colors/serialize-colors";
import type { Appearance, Gamut } from "#/lib/colors/types";

export function generateSurfaces(
	mode: Appearance,
	background: Color,
	gray: Color,
	accent: Color,
	gamut: Gamut,
) {
	return {
		graySurface: serializeColor(gray),
		accentSurface: generateAlpha(
			accent,
			background,
			gamut,
			mode === "light" ? 0.8 : 0.5,
		),
	};
}
