import Color from "colorjs.io";
import { describe, expect, test } from "vitest";
import { generateAlpha } from "#/lib/colors/generate-alpha";
import { generateColors } from "#/lib/colors/generate-colors";
import { formatOklch } from "#/lib/colors/serialize-colors";
import { radixScaleNames, radixScaleColors } from "#/lib/colors/radix-data";

const samples = [
	"#2A69C0",
	"#1B115B",
	"#ffcc00",
	"#afff00",
	"#000",
	"#fff",
	"#808080",
	"#808081",
	"color(display-p3 1 0 0)",
	radixScaleColors.blue.blue9,
	radixScaleColors.gray.gray9,
	"rgb(12 45 235 / 40%)",
];

for (const appearance of ["light", "dark"] as const) {
	const background = appearance === "light" ? "#fff9ef" : "#15121b";
	const gray = "#E5E7EB";
	for (const gamut of ["srgb", "p3"] as const) {
		describe(appearance + " " + gamut, () => {
			test.each(samples)(
				"finite scales and reversible alpha for %s",
				(accent) => {
					const options = { appearance, accent, gray, background, gamut };
					const result = generateColors(options);
					expect(generateColors(options)).toEqual(result);
					const base = new Color(result.background)
						.to(gamut)
						.coords.map(Number);
					for (const [solid, alpha] of [
						[result.accentScale, result.accentScaleAlpha],
						[result.grayScale, result.grayScaleAlpha],
					] as const) {
						expect(solid).toHaveLength(12);
						expect(alpha).toHaveLength(12);
						solid.forEach((value, i) => {
							expect(value).not.toMatch(/NaN|Infinity|none|undefined/);
							const target = new Color(value).to(gamut);
							expect(target.inGamut(gamut, { epsilon: 1e-5 })).toBe(true);
							for (const overlay of [alpha[i], formatOklch(alpha[i])]) {
								const top = new Color(overlay).to(gamut);
								expect(top.alpha).toBeGreaterThanOrEqual(0);
								expect(top.alpha).toBeLessThanOrEqual(1);
								top.coords.forEach((channel, k) => {
									const blended =
										Number(channel) * top.alpha + base[k] * (1 - top.alpha);
									expect(
										Math.abs(blended - Number(target.coords[k])),
										value,
									).toBeLessThanOrEqual(1 / 255);
								});
							}
						});
					}
				},
			);
		});
	}
	test(appearance + " hover stays continuous at L=0.4", () => {
		const hover = (l: number) =>
			new Color(
				generateColors({
					appearance,
					gray,
					background,
					accent: `oklch(${l} 0.09 260)`,
				}).accentScale[9],
			);
		expect(hover(0.39999).deltaEOK(hover(0.40001))).toBeLessThan(0.005);
	});
}
test("opacity respects the channel requiring the greatest change", () => {
	const bg = new Color("#808080"),
		target = new Color("#cc1a80");
	const result = new Color(generateAlpha(target, bg, "srgb"));
	expect(result.alpha).toBeCloseTo(102 / 128, 7);
	expect(new Color(generateAlpha(bg, bg, "srgb")).alpha).toBe(0);
	expect(new Color(generateAlpha(target, bg, "srgb", 0.9)).alpha).toBeCloseTo(
		0.9,
	);
});
test.each([-0.01, 1.01, NaN, Infinity])(
	"rejects invalid hue variation %s",
	(hueVariation) => {
		expect(() =>
			generateColors({
				appearance: "light",
				background: "#fff",
				gray: "#888",
				accent: "blue",
				hueVariation,
			}),
		).toThrow(RangeError);
	},
);
test.each([
	["oklch(62% 0.123509688 458.989709)", "oklch(62% 0.1235 98.99)"],
	["oklch(25.3245448% 0.123509688 278.989709)", "oklch(25.32% 0.1235 278.99)"],
	["oklch(62% 0.12 -0.001 / 0.123456)", "oklch(62% 0.12 0 / 0.123)"],
	["#fff", "oklch(100% 0 0)"],
])("compact clipboard format for %s", (input, expected) =>
	expect(formatOklch(input)).toBe(expected),
);

for (const appearance of ["light", "dark"] as const) {
	test.each([...radixScaleNames])(
		appearance + " retains eligible Radix step 9 anchors for %s",
		(name) => {
			const key = appearance === "light" ? name : (`${name}Dark` as const);
			const accent = Object.values(radixScaleColors[key])[8];
			const background = appearance === "light" ? "#fff" : "#111";
			const options = {
				appearance,
				accent,
				background,
				gray: "#888",
				gamut: "p3" as const,
			};
			const result = generateColors(options);
			const seed = new Color(accent);
			const primary = new Color(result.accentScale[8]);
			expect(primary.to("xyz-d65").coords.every(Number.isFinite)).toBe(true);
			if (seed.deltaEOK(new Color(background)) >= 0.24) {
				expect(primary.deltaEOK(seed)).toBeLessThan(0.0001);
			}
		},
	);
}
