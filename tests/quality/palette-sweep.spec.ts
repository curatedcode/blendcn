import Color from "colorjs.io";
import { expect, test } from "vitest";
import { generateTheme } from "#/lib/colors/generate-theme";
import { generateColors } from "#/lib/colors/generate-colors";
import { generatePaletteMappings } from "#/lib/colors/generate-palette-mappings";
import { formatOklch } from "#/lib/colors/serialize-colors";

const backgrounds = [
	["#ffffff", "#111111"],
	["#fffbef", "#191112"],
	["#eef4ff", "#10182a"],
	["#f2fff5", "#000000"],
];
const styles = ["categorical", "monochromatic", "diverging"] as const;
function seeds(index: number) {
	const [day, night] = backgrounds[index % backgrounds.length];
	const hue = (index * 137.507764) % 360;
	const accent = `oklch(${0.12 + ((index * 47) % 79) / 100} ${(index % 11) * 0.032} ${hue})`;
	const gray = index % 3 === 0 ? "#888" : "#8B8D98";
	const light = { background: day, accent, gray };
	const dark = { background: night, accent, gray };
	return { light, dark };
}

test("sweep generated CSS and report reproducible counterexamples", () => {
	const counts: Record<string, number> = {};
	const examples: Record<string, unknown> = {};
	let total = 0,
		failed = 0,
		invalid = 0,
		outside = 0,
		maxExcursion = 0,
		overOneLevel = 0;
	for (let index = 0; index < 300; index++) {
		const input = seeds(index);
		for (const mode of ["standard", "enhanced", "brand"] as const) {
			const options = {
				gamut: "p3",
				mode: mode === "brand" ? "standard" : mode,
				preserveBrandColor: mode === "brand",
				chartStyle: styles[index % 3],
			} as const;
			const result = generateTheme(input, options);
			for (const gamut of ["srgb", "p3"] as const) {
				const output = result[gamut];
				if (!output) throw new Error("Missing " + gamut);
				for (const appearance of ["light", "dark"] as const) {
					total++;
					const diagnostics = output.diagnostics[appearance];
					const details = {
						index,
						...options,
						gamut,
						appearance,
						seed: input[appearance],
					};
					if (diagnostics.failures.length) failed++;
					if (diagnostics.outOfGamut.length) {
						outside++;
						for (const key of diagnostics.outOfGamut) {
							const tokens: Record<string, string> = output.tokens[appearance];
							const channels = new Color(formatOklch(tokens[key]))
								.to(gamut)
								.coords.map(Number);
							const excess = Math.max(
								...channels.map((x) => Math.max(0, -x, x - 1)),
							);
							maxExcursion = Math.max(maxExcursion, excess);
							if (excess > 1 / 255) overOneLevel++;
						}
						examples.gamut ??= { ...details, tokens: diagnostics.outOfGamut };
					}
					for (const check of diagnostics.failures) {
						const key = mode + " " + check.role;
						counts[key] = (counts[key] ?? 0) + 1;
						examples[key] ??= { ...details, ratio: check.ratio };
					}
					const values = Object.values(output.tokens[appearance]);
					if (
						values.some(
							(value) =>
								!new Color(formatOklch(value))
									.to("xyz-d65")
									.coords.every(Number.isFinite),
						)
					)
						invalid++;
				}
			}
		}
	}
	console.log(
		JSON.stringify(
			{
				total,
				failed,
				outside,
				maxExcursion,
				overOneLevel,
				invalid,
				counts,
				examples,
			},
			null,
			2,
		),
	);
	expect(total).toBe(3600);
	expect(invalid).toBe(0);
	// Strict quality gates stay separate from the fast regression suite.
	expect.soft(failed, "themes with contrast failures").toBe(0);
	expect
		.soft(outside, "themes with out-of-gamut tokens after rounding")
		.toBe(0);
}, 180000);

test("measure a picker update with the opposite mode cached", () => {
	const dark = generateColors({ ...seeds(0).dark, appearance: "dark" });
	const times: number[] = [];
	for (let i = 0; i < 110; i++) {
		const input = seeds(i).light;
		const start = performance.now();
		const light = generateColors({ ...input, appearance: "light" });
		generatePaletteMappings({ light, dark });
		if (i >= 10) times.push(performance.now() - start);
	}
	times.sort((a, b) => a - b);
	console.log({
		samples: times.length,
		medianMs: times[49],
		p95Ms: times[94],
		maxMs: times[99],
		over16ms: times.filter((time) => time > 16).length,
	});
	expect(times[94], "95th percentile generation time in ms").toBeLessThan(16);
}, 60000);

test("record the largest neighboring scale jump during a hue sweep", () => {
	for (const appearance of ["light", "dark"] as const) {
		let previous: Color[] = [];
		let worst = { distance: 0, hue: 0, step: 0 };
		for (let hue = 0; hue <= 360; hue++) {
			const colors = generateColors({
				appearance,
				background: appearance === "light" ? "#fff" : "#111",
				gray: "#888",
				accent: `oklch(60% 0.12 ${hue})`,
			});
			const ramp = colors.accentScale.map((value) => new Color(value));
			previous.forEach((color, i) => {
				const distance = color.deltaEOK(ramp[i]);
				if (distance > worst.distance) worst = { distance, hue, step: i + 1 };
			});
			previous = ramp;
		}
		console.log(appearance, worst);
		// Project review threshold for a one-degree move, in OKLab units.
		expect.soft(worst.distance).toBeLessThan(0.03);
	}
}, 60000);
