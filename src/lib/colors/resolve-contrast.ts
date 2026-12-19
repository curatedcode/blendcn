import Color from "colorjs.io";
import { clamp, composite, lch, mapGamut } from "#/lib/colors/gamut-mapping";
import type { Gamut } from "#/lib/colors/types";

export const black = new Color("#000");

export const white = new Color("#fff");

const xyz = Color.Space.get("xyz-d65");
function luminance(color: Color) {
	return clamp(xyz.from(color)[1]);
}
function ratio(x: number, y: number) {
	return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export function contrast(a: Color, b: Color) {
	return ratio(luminance(a), luminance(b));
}

export function resolveContrast(
	seed: Color,
	bases: Color[],
	minimum: number,
	gamut: Gamut,
	opacity = 1,
) {
	const luminances = bases.map(luminance);
	function score(color: Color) {
		const y = luminance(color);
		let worst = Infinity;
		for (let i = 0; i < bases.length; i++) {
			const painted =
				opacity === 1
					? y
					: luminance(composite(color, bases[i], gamut, opacity));
			worst = Math.min(worst, ratio(painted, luminances[i]));
		}
		return worst;
	}
	const original = mapGamut(seed, gamut);
	const goal = minimum + 0.01;
	const initialScore = score(original);
	if (initialScore >= goal) return original;
	const [l, c, h] = lch(original);
	let best = original,
		bestScore = initialScore,
		distance = Infinity;
	for (const end of [0, 1]) {
		let fail = l,
			pass = end;
		let candidate = new Color("oklch", [end, 0, 0]);
		const limit = score(candidate);
		if (limit < goal) {
			if (distance === Infinity && limit > bestScore) {
				best = candidate;
				bestScore = limit;
			}
			continue;
		}
		for (let i = 0; i < 13; i++) {
			const middle = (fail + pass) / 2;
			const next = mapGamut(new Color("oklch", [middle, c, h]), gamut);
			if (score(next) >= goal) {
				pass = middle;
				candidate = next;
			} else fail = middle;
		}
		const delta = original.deltaEOK(candidate);
		if (delta < distance) {
			best = candidate;
			distance = delta;
		}
	}
	return best;
}

export function foreground(fills: Color[], candidates: Color[] = []) {
	const choices = [...candidates, white, black];
	let best = black,
		highest = 0;
	for (const color of choices) {
		const ratio = Math.min(...fills.map((fill) => contrast(color, fill)));
		if (ratio >= 4.51) return color;
		if (ratio > highest) {
			best = color;
			highest = ratio;
		}
	}
	return best;
}
