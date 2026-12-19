// Adapted from https://github.com/radix-ui/website/blob/main/components/generateColors.tsx
import BezierEasing from "bezier-easing";
import Color from "colorjs.io";
import { clamp, lch, mapGamut } from "#/lib/colors/gamut-mapping";
import { interpolateScale } from "#/lib/colors/interpolate-scale";
import { twelve, type Appearance, type Gamut } from "#/lib/colors/types";

const lightCurve = BezierEasing(0, 2, 0, 2);

export function generateScale(
	source: Color,
	background: Color,
	mode: Appearance,
	gray: boolean,
	gamut: Gamut,
	hueVariation: number,
) {
	const { scale, anchor } = interpolateScale(source, mode, gray);
	const [, chroma, hue] = lch(source);
	const [, anchorC, anchorH] = lch(anchor);
	const light = mode === "light";
	const start = light ? 1 : lch(scale[0])[0];
	const bg = lch(background)[0];
	const easing = clamp(1 - 3 * (bg / Math.max(start, 1e-6) - 1));
	const curve = light ? lightCurve : BezierEasing(easing, 0, easing, 0);
	const peak = Math.max(...scale.map((color) => lch(color)[1]));
	const denominator = Math.max(anchorC, peak * 0.12, 1e-6);
	const ramp = twelve((i) => {
		const [l, c, h] = lch(scale[i]);
		const progress = light ? (11 - i) / 12 : (11 - i) / 11;
		const adjusted = l + (bg - start) * curve(progress);
		const offset =
			anchorC > 1e-5 && c > 1e-5 ? ((h - anchorH + 540) % 360) - 180 : 0;
		const saturation =
			peak < 1e-6
				? chroma * Math.sin(Math.PI * l)
				: Math.min(1.5 * chroma, (c * chroma) / denominator);
		return mapGamut(
			new Color("oklch", [
				clamp(adjusted),
				saturation,
				hue + offset * hueVariation,
			]),
			gamut,
		);
	});
	if (!gray) {
		// Crossfade into the reference solid when the user's swatch approaches the canvas.
		// Saturated accents can remain distinct even at similar lightness.
		const transition = 0.18 - 0.06 * clamp(chroma / 0.15);
		const t = clamp((source.deltaEOK(background) - 0.06) / transition);
		const weight = t * t * (3 - 2 * t);
		ramp[8] =
			weight === 1
				? source.to("oklch")
				: mapGamut(
						Color.mix(ramp[8], source, weight, { space: "oklab" }),
						gamut,
					);
		const [l, c, h] = lch(ramp[8]);
		const delta = lch(scale[9])[0] - lch(scale[8])[0];
		const amount = Math.min(0.085, Math.max(0.04, Math.abs(delta)));
		const preferred = Math.tanh(delta / 0.018);
		const direction =
			preferred +
			(1 - preferred) * clamp(1 - l / 0.18) -
			(1 + preferred) * clamp(1 - (1 - l) / 0.18);
		ramp[9] = mapGamut(
			new Color("oklch", [l + amount * direction, c, h]),
			gamut,
		);
		// Give bright solid fills a lighter, less saturated text step in dark mode.
		if (mode === "dark" && c > 0) {
			const [textL, textC, textH] = lch(ramp[10]);
			const strength = clamp((l - 0.65) / 0.12) * clamp(c / 0.09);
			const target = Math.min(
				0.95,
				lch(ramp[9])[0] + 0.065,
				lch(ramp[11])[0] - 0.035,
			);
			const lift = Math.max(0, target - textL) * strength;
			if (lift > 0) {
				// Yellow can run out of lightness before the hover and text separate.
				const gap = textL + lift - lch(ramp[9])[0];
				const ceiling = lch(ramp[9])[1] - Math.max(0, 0.05 - gap);
				const reduced = textC * (1 - 2 * lift);
				const softened =
					reduced -
					clamp(lift / 0.025) * Math.max(0, reduced - Math.max(0, ceiling));
				ramp[10] = mapGamut(
					new Color("oklch", [textL + lift, softened, textH]),
					gamut,
				);
			}
		}
		for (const i of [10, 11]) {
			const color = ramp[i];
			color.coords[1] = Math.min(lch(color)[1], Math.max(c, lch(ramp[7])[1]));
		}
	}
	return ramp;
}
