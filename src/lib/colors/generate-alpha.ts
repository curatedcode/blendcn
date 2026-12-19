import type Color from "colorjs.io";
import { clamp } from "#/lib/colors/gamut-mapping";
import { numberCss } from "#/lib/colors/serialize-colors";
import type { Gamut } from "#/lib/colors/types";
// Solve in encoded RGB. The requested opacity is a floor when a channel would clip.
export function generateAlpha(
	target: Color,
	background: Color,
	gamut: Gamut,
	minimum = 0,
) {
	const base = background.to(gamut).coords.map(clamp);
	const channels = target.to(gamut).coords.map(clamp);
	let alpha = clamp(minimum);
	for (let i = 0; i < 3; i++) {
		const delta = channels[i] - base[i];
		if (Math.abs(delta) < 1e-9) continue;
		const capacity = delta > 0 ? 1 - base[i] : base[i];
		alpha = Math.max(alpha, Math.abs(delta) / capacity);
	}
	if (alpha === 0) return "oklch(0% 0 0 / 0)";
	alpha = clamp(Math.ceil(alpha * 1e8) / 1e8);
	const rgb = channels.map((value, i) =>
		numberCss(clamp(base[i] + (value - base[i]) / alpha)),
	);
	const space = gamut === "p3" ? "display-p3" : "srgb";
	return `color(${space} ${rgb.join(" ")} / ${alpha})`;
}
