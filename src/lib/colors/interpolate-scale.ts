import Color from "colorjs.io";
import { referenceScales } from "#/lib/colors/reference-scales";
import { type Appearance, twelve } from "#/lib/colors/types";

// Squared deltaEOK on already converted OKLab coordinates.
function distanceSquared(a: Color, b: Color) {
	const x = a.coords,
		y = b.coords;
	return (
		(Number(x[0]) - Number(y[0])) ** 2 +
		(Number(x[1]) - Number(y[1])) ** 2 +
		(Number(x[2]) - Number(y[2])) ** 2
	);
}

// Inverse-distance weights converge to the exact swatch at a match.
// Ties transfer influence continuously between neighboring ramps.
function weights(distances: number[]) {
	const nearest = Math.min(...distances);
	const raw = distances.map((d) =>
		nearest === 0 ? Number(d === 0) : (nearest / d) ** 2,
	);
	const sum = raw.reduce((total, w) => total + w, 0);
	return raw.map((w) => w / sum);
}

function blend(colors: Color[], factors: number[]) {
	let l = 0,
		a = 0,
		b = 0;
	for (const [index, color] of colors.entries()) {
		const w = factors[index];
		l += w * Number(color.coords[0]);
		a += w * Number(color.coords[1]);
		b += w * Number(color.coords[2]);
	}
	return new Color("oklab", [l, a, b]);
}

export function interpolateScale(
	source: Color,
	mode: Appearance,
	gray: boolean,
) {
	const lab = source.to("oklab");
	const references = referenceScales(mode, gray);
	const distances = references.map((row) =>
		Math.min(...row.scale.map((color) => distanceSquared(lab, color))),
	);
	const factors = weights(distances);
	const mixed = twelve((i) =>
		blend(
			references.map((row) => row.scale[i]),
			factors,
		),
	);
	const anchor = blend(
		mixed,
		weights(mixed.map((color) => distanceSquared(lab, color))),
	);
	return {
		scale: twelve((i) => mixed[i].to("oklch")),
		anchor: anchor.to("oklch"),
	};
}
