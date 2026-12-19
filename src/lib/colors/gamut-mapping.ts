import Color from "colorjs.io";
import type { Gamut } from "#/lib/colors/types";

export const clamp = (value: number | null) =>
	Math.max(0, Math.min(1, value ?? 0));

export function lch(color: Color): [number, number, number] {
	const [l, c, h] = (color.spaceId === "oklch" ? color : color.to("oklch"))
		.coords;
	if (
		l === null ||
		c === null ||
		!Number.isFinite(l) ||
		!Number.isFinite(c) ||
		!Number.isFinite(color.alpha)
	)
		throw new RangeError("Invalid color coordinates");
	if (c < 1e-6) return [clamp(l), 0, 0];
	if (h === null || !Number.isFinite(h))
		throw new RangeError("Missing hue for chromatic color");
	return [clamp(l), c, h];
}

const linearSpaces = {
	srgb: Color.Space.get("srgb-linear"),
	p3: Color.Space.get("p3-linear"),
};

export function mapGamut(color: Color, gamut: Gamut): Color {
	const [l, c, h] = lch(color);
	const make = (chroma: number) =>
		new Color("oklch", [l, chroma, h], color.alpha);
	if (l === 1 || l === 0 || c === 0) return make(0);
	const original = make(c);
	// The linear and encoded RGB cubes have the same boundaries.
	const space = linearSpaces[gamut];
	function fits() {
		const [r, g, b] = space.from(original);
		return (
			r !== null &&
			g !== null &&
			b !== null &&
			r >= 0 &&
			r <= 1 &&
			g >= 0 &&
			g <= 1 &&
			b >= 0 &&
			b <= 1
		);
	}
	if (fits()) return original;
	let low = 0,
		high = Math.min(c, 1);
	for (let i = 0; i < 17; i++) {
		const middle = (low + high) / 2;
		original.coords[1] = middle;
		if (fits()) low = middle;
		else high = middle;
	}
	return make(low);
}

export function composite(
	top: Color,
	base: Color,
	gamut: Gamut,
	alpha = top.alpha,
) {
	const a = clamp(alpha);
	const under = base.to(gamut).coords;
	const over = top.to(gamut).coords;
	const mix = (i: number) => clamp(over[i]) * a + clamp(under[i]) * (1 - a);
	return new Color(gamut, [mix(0), mix(1), mix(2)]);
}
