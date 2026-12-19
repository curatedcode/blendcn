import Color from "colorjs.io";
import { clamp, lch } from "#/lib/colors/gamut-mapping";
import { resolveContrast } from "#/lib/colors/resolve-contrast";
import type { ChartStyle, Gamut } from "#/lib/colors/types";

// Machado, Oliveira & Fernandes (2009), severity 1.0, linear sRGB.
// https://doi.org/10.1109/TVCG.2009.113
const simulations = [
	[
		0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882,
		-0.048116, 1.051998,
	],
	[
		0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182,
		0.04294, 0.968881,
	],
	[
		1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733,
		0.691367, 0.3039,
	],
];

function views(color: Color) {
	const [r, g, b] = color.to("srgb-linear").coords.map(clamp);
	const simulated = simulations.map((matrix) => {
		const at = (i: number) =>
			clamp(matrix[i] * r + matrix[i + 1] * g + matrix[i + 2] * b);
		return new Color("srgb-linear", [at(0), at(3), at(6)]).to("oklab");
	});
	return [color.to("oklab"), ...simulated];
}

export function generateChartColors(
	primary: Color,
	bases: Color[],
	style: ChartStyle,
	gamut: Gamut,
) {
	const [, c, h] = lch(primary);
	const light = lch(bases[0])[0] > 0.6;
	const make = (l: number, chroma: number, hue: number) =>
		resolveContrast(new Color("oklch", [l, chroma, hue]), bases, 3, gamut);
	const chroma = Math.max(0.12, Math.min(c, 0.21));
	if (style !== "categorical") {
		const edge = lch(make(light ? 0.95 : 0.1, 0, h))[0];
		const outer = light ? 0.24 : 0.94;
		if (style === "monochromatic")
			return [0, 1, 2, 3, 4].map((i) =>
				make(edge + ((outer - edge) * i) / 4, c, h),
			);

		const middle = (outer + edge) / 2;
		return [
			make(outer, chroma, h),
			make(middle, chroma, h),
			make(edge, 0, 0),
			make(middle, chroma, h + 180),
			make(outer, chroma, h + 180),
		];
	}
	const selected = [resolveContrast(primary, bases, 3, gamut)];
	const pool = Array.from({ length: 12 }, (_, i) =>
		make(
			light ? (i % 2 ? 0.48 : 0.62) : i % 2 ? 0.71 : 0.85,
			chroma,
			h + 30 * i,
		),
	);
	const chosen = selected.map(views);
	const options = pool.map(views);
	while (selected.length < 5) {
		const scores = options.map((option) =>
			Math.min(
				...chosen.flatMap((other) =>
					other.map((color, i) => color.deltaEOK(option[i])),
				),
			),
		);
		const index = scores.indexOf(Math.max(...scores));
		chosen.push(options.splice(index, 1)[0]);
		selected.push(pool.splice(index, 1)[0]);
	}
	return selected;
}
