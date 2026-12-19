import Color from "colorjs.io";
import { expect, test } from "vitest";
import { generatePaletteMappings } from "#/lib/colors/generate-palette-mappings";
import { generateTheme } from "#/lib/colors/generate-theme";
import { generateUserColorsCss } from "#/lib/colors/generate-user-colors-css";

function seeds(accent: string) {
	const gray = "#8b8d98";
	return {
		light: { accent, gray, background: "#fff" },
		dark: { accent, gray, background: "#111" },
	};
}
test.each(["#000", "#050505", "#0a0b0c", "#fafafa", "#fff"])(
	"neutral solid and hover separation for %s",
	(accent) => {
		const theme = generateTheme(seeds(accent), {
			preserveBrandColor: true,
			gamut: "p3",
		});
		// biome-ignore lint/style/noNonNullAssertion: test will fail if this is null
		for (const variant of [theme.srgb, theme.p3!]) {
			for (const mode of ["light", "dark"] as const) {
				const tokens = variant.tokens[mode];
				const solid = new Color(tokens["sidebar-primary"]);
				expect(
					solid.contrastWCAG21(new Color(tokens.sidebar)),
				).toBeGreaterThanOrEqual(3);
				expect(
					solid.deltaEOK(new Color(variant.colors[mode].accentScale[9])),
				).toBeGreaterThan(0.035);
				expect(variant.diagnostics[mode].failures).toEqual([]);
			}
		}
	},
);
test.each(["#ffcc00", "#84cc16", "#2563eb", "#7c3aed", "#ef4444"])(
	"brand fills and readable links for %s",
	(accent) => {
		const theme = generateTheme(seeds(accent), { preserveBrandColor: true });
		for (const mode of ["light", "dark"] as const) {
			const tokens: Record<string, string> = theme.srgb.tokens[mode];
			expect(
				new Color(tokens.primary).deltaEOK(new Color(accent)),
			).toBeLessThan(0.001);
			expect(
				new Color(tokens["primary-text"]).contrastWCAG21(
					new Color(tokens.background),
				),
			).toBeGreaterThanOrEqual(4.5);
			expect(theme.srgb.diagnostics[mode].failures).toEqual([]);
		}
	},
);
test.each(["#ffcc00", "#84cc16"])(
	"dark %s text is separated from solid and hover",
	(accent) => {
		const ramp = generateTheme(seeds(accent)).srgb.colors.dark.accentScale;
		for (const i of [8, 9])
			expect(new Color(ramp[i]).deltaEOK(new Color(ramp[10]))).toBeGreaterThan(
				0.035,
			);
	},
);
test("toggling the same palette updates cached mappings and exported utilities", () => {
	const { colors, tokens } = generateTheme(seeds("#ffcc00")).srgb;
	const branded = generatePaletteMappings(colors, { preserveBrandColor: true });
	expect(branded.light.primary).not.toBe(tokens.light.primary);
	expect(generatePaletteMappings(colors)).toEqual(tokens);
	for (const colorFormat of ["hex", "oklch", "hsl", "srgb"] as const) {
		const css = generateUserColorsCss({
			theme: "both",
			colorFormat,
			darkModeVariant: "data-attribute",
			includeSupportsMediaQuery: false,
			includeThemeInlineVariables: true,
			includeScrollbarStyling: false,
			indentation: { type: "tab" },
			uppercaseHex: false,
			paletteMappings: branded,
		});
		expect(css.match(/--primary-text:/g)).toHaveLength(2);
		expect(css).toContain("--color-primary-hover: var(--primary-hover)");
		expect(css).toContain(".text-primary {");
		expect(css).toContain('[class~="hover:bg-primary/90"]:hover');
		if (colorFormat === "hex") expect(css).toContain("--primary: #ffcc00;");
	}
});
