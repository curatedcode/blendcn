import { generateColors } from "#/lib/colors/generate-colors";
import {
	generateEnhancedPaletteMappings,
	generatePaletteMappings,
} from "#/lib/colors/generate-palette-mappings";
import { formatOklch, serializeTheme } from "#/lib/colors/serialize-colors";
import { validateTheme } from "#/lib/colors/validate-theme";
import type {
	ColorOptions,
	Gamut,
	MappingOptions,
	ModePair,
} from "#/lib/colors/types";

type Seeds = Omit<ColorOptions, "appearance" | "gamut">;

export interface ThemeOptions extends MappingOptions {
	mode?: "standard" | "enhanced";
	gamut?: Gamut;
}

export function generateTheme(
	input: ModePair<Seeds>,
	options: ThemeOptions = {},
) {
	function build(gamut: Gamut) {
		const colors = {
			light: generateColors({ ...input.light, appearance: "light", gamut }),
			dark: generateColors({ ...input.dark, appearance: "dark", gamut }),
		};
		const tokens =
			options.mode === "enhanced"
				? generateEnhancedPaletteMappings(colors, options)
				: generatePaletteMappings(colors, options);
		// Check the same rounded values that appear in the exported stylesheet.
		function exported(values: typeof tokens.light) {
			const result = { ...values };
			for (const key of Object.keys(values) as (keyof typeof values)[]) {
				result[key] = formatOklch(values[key], gamut);
			}
			return result;
		}
		const diagnostics = {
			light: validateTheme(exported(tokens.light), gamut, "light"),
			dark: validateTheme(exported(tokens.dark), gamut, "dark"),
		};
		return { colors, tokens, diagnostics };
	}
	const srgb = build("srgb");
	const p3 = options.gamut === "p3" ? build("p3") : undefined;
	return { srgb, p3, css: serializeTheme(srgb.tokens, p3?.tokens) };
}
