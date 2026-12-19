import Color from "colorjs.io";
import { expect, test } from "vitest";
import { allCssVariables } from "#/components/color-field/types";
import { generatePaletteMappings } from "#/lib/colors/generate-palette-mappings";
import { generateTheme } from "#/lib/colors/generate-theme";
import { generateUserColorsCss } from "#/lib/colors/generate-user-colors-css";
import { validateTheme } from "#/lib/colors/validate-theme";

function seeds(accent: string) {
	const gray = "#8B8D98";
	return {
		light: { accent, gray, background: "#fff" },
		dark: { accent, gray, background: "#111" },
	};
}
// Independently calculate WCAG contrast from the CSS strings, including opacity.
function ratio(ink: string, fill: string, base: string, opacity = 1) {
	const rgb = (css: string) => new Color(css).to("srgb").coords.map(Number);
	const luminance = (channels: number[]) =>
		channels.reduce((sum, x, i) => {
			const value = Math.max(0, Math.min(1, x));
			const linear =
				value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
			return sum + linear * [0.2126, 0.7152, 0.0722][i];
		}, 0);
	const under = rgb(base);
	const a = luminance(rgb(ink));
	const b = luminance(
		rgb(fill).map((x, i) => x * opacity + under[i] * (1 - opacity)),
	);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
for (const mode of ["standard", "enhanced"] as const) {
	test.each([
		"#1B115B",
		"#ffcc00",
		"#afff00",
		"#000",
		"#fff",
		"#888",
		"#0044ff",
	])(`${mode} rendered token pairs for %s`, (accent) => {
		const theme = generateTheme(seeds(accent), { mode });
		const blocks = Array.from(
			theme.css.matchAll(/(:root|\.dark)\s*\{([^}]+)\}/g),
		);
		expect(blocks.map((m) => m[1])).toEqual([":root", ".dark"]);
		for (const [selector, appearance] of [
			[0, "light"],
			[1, "dark"],
		] as const) {
			const tokens = Object.fromEntries(
				Array.from(
					blocks[selector][2].matchAll(/--([\w-]+): ([^;]+);/g),
					(m) => [m[1], m[2]],
				),
			);
			for (const key of allCssVariables) expect(tokens[key], key).toBeTruthy();
			const report = theme.srgb.diagnostics[appearance];
			expect(report.failures).toEqual([]);
			expect(report.checks.every((check) => Number.isFinite(check.apca))).toBe(
				true,
			);
			for (const base of [tokens.background, tokens.card, tokens.popover]) {
				expect(
					ratio(tokens["primary-text"] ?? tokens.primary, base, base),
				).toBeGreaterThanOrEqual(4.5);
				expect(
					ratio(tokens["primary-foreground"], tokens.primary, base),
				).toBeGreaterThanOrEqual(4.5);
				const hover = ratio(
					tokens["primary-foreground"],
					tokens["primary-hover"] ?? tokens.primary,
					base,
					mode === "standard" ? 0.9 : 1,
				);
				expect(hover).toBeGreaterThanOrEqual(4.5);
				expect(
					ratio(base, tokens.ring, base, mode === "standard" ? 0.5 : 1),
				).toBeGreaterThanOrEqual(3);
				expect(ratio(tokens.input, base, base)).toBeGreaterThanOrEqual(3);
				const check = report.checks.find(
					(row) => row.role === "primary hover on background",
				);
				if (base === tokens.background)
					expect(check?.ratio).toBeCloseTo(hover, 2);
			}
			if (mode === "enhanced" && accent === "#ffcc00") {
				expect(
					new Color(tokens.primary).deltaEOK(new Color(accent)),
				).toBeLessThan(0.001);
				expect(tokens["primary-text"]).toBeDefined();
			}
		}
	});
}
test("diagnostics flag deliberately broken tokens", () => {
	const { light } = generateTheme(seeds("#ffcc00")).srgb.tokens;
	const report = validateTheme({
		...light,
		foreground: light.background,
		"primary-foreground": light.primary,
		input: light.background,
		ring: light.background,
	});
	expect(report.failures.map((check) => check.role)).toEqual(
		expect.arrayContaining([
			"foreground",
			"primary",
			"input on background",
			"focus on background",
		]),
	);
});
test.each(["categorical", "monochromatic", "diverging"] as const)(
	"five distinct %s chart colors",
	(chartStyle) => {
		const result = generateTheme(seeds("#1B115B"), { chartStyle });
		for (const tokens of Object.values(result.srgb.tokens)) {
			const charts = (
				["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const
			).map((key) => new Color(tokens[key]));
			for (const [i, color] of charts.entries()) {
				for (const other of charts.slice(i + 1))
					expect(color.deltaEOK(other)).toBeGreaterThan(0.025);
			}
			if (chartStyle === "diverging")
				expect(charts[2].to("oklch").coords[1]).toBeCloseTo(0);
			if (chartStyle === "monochromatic") {
				const levels = charts.map((color) =>
					Number(color.to("oklch").coords[0]),
				);
				const sorted = [...levels].sort((a, b) => a - b);
				expect([sorted, [...sorted].reverse()]).toContainEqual(levels);
			}
		}
	},
);
test("wide-gamut export preserves the sRGB fallback and matches the copy dialog", () => {
	const input = seeds("color(display-p3 1 0 0)");
	const plain = generateTheme(input);
	const wide = generateTheme(input, { gamut: "p3" });
	expect(wide.css.startsWith(`${plain.css}\n@supports`)).toBe(true);
	expect(wide.css).toContain("@media (color-gamut: p3)");
	expect(wide.p3?.tokens.light.primary).not.toBe(
		plain.srgb.tokens.light.primary,
	);
	const css = generateUserColorsCss({
		theme: "both",
		colorFormat: "oklch",
		darkModeVariant: "class",
		includeSupportsMediaQuery: false,
		includeThemeInlineVariables: false,
		includeScrollbarStyling: true,
		indentation: { type: "tab" },
		uppercaseHex: false,
		paletteMappings: plain.srgb.tokens,
	});
	const declarations = (text: string) =>
		text.match(/--[a-z0-9-]+: oklch\([^)]+\);/g);
	expect(declarations(css)).toHaveLength(68);
	expect(declarations(css)).toEqual(declarations(plain.css));
});

test("cached mode mappings isolate edits and follow palette and chart changes", () => {
	const { colors, tokens } = generateTheme(seeds("#1B115B")).srgb;
	const edited = generatePaletteMappings(colors);
	edited.dark.primary = "#fff";
	expect(generatePaletteMappings(colors)).toEqual(tokens);
	colors.dark.grayScale[5] = "oklch(52% 0 0)";
	const updated = generatePaletteMappings(colors);
	expect(updated.dark.border).toBe("oklch(52% 0 0)");
	expect(updated.light).toEqual(tokens.light);
	const diverging = generatePaletteMappings(colors, {
		chartStyle: "diverging",
	});
	expect(diverging.dark["chart-3"]).not.toBe(updated.dark["chart-3"]);
});

test("tinted surfaces preserve the canvas and support shared destructive text", () => {
	const input = seeds("oklch(77% 0.128 195.885096)");
	input.light.background = "#eef4ff";
	input.dark.background = "#10182a";
	const result = generateTheme(input, { gamut: "p3" });
	// biome-ignore lint/style/noNonNullAssertion: test will fail if this is null anyways
	for (const variant of [result.srgb, result.p3!]) {
		for (const mode of ["light", "dark"] as const) {
			const tokens = variant.tokens[mode];
			expect(
				new Color(tokens.background).deltaEOK(
					new Color(input[mode].background),
				),
			).toBeLessThan(0.0001);
			expect(variant.diagnostics[mode].failures).toEqual([]);
			expect(variant.diagnostics[mode].outOfGamut).toEqual([]);
		}
	}
});
