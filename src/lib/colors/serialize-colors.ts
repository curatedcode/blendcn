import Color from "colorjs.io";
import { lch } from "#/lib/colors/gamut-mapping";
import type { Gamut, ModePair } from "#/lib/colors/types";

export const numberCss = (value: number) => Number(value.toFixed(9));

export function serializeColor(color: Color) {
	const [l, c, h] = lch(color);
	const alpha = color.alpha < 1 ? ` / ${numberCss(color.alpha)}` : "";
	return (
		"oklch(" +
		numberCss(l * 100) +
		"% " +
		numberCss(c) +
		" " +
		numberCss(h) +
		alpha +
		")"
	);
}

// Round only at the CSS boundary. Scale generation uses serializeColor above.
export function formatOklch(value: string, gamut?: Gamut) {
	const color = new Color(value);
	const [l, c, h] = lch(color);
	const lightness = Number((l * 100).toFixed(2));
	let chroma = Number(c.toFixed(4));
	let hue =
		chroma === 0 ? 0 : Number((((h % 360) + 360) % 360).toFixed(2)) % 360;
	// Rounding L and H can put a boundary color outside its original gamut.
	// Search on the exported four-decimal chroma grid to keep the result stable.
	const target =
		gamut ?? (color.inGamut("srgb", { epsilon: 1e-6 }) ? "srgb" : "p3");
	const rounded = new Color("oklch", [lightness / 100, chroma, hue]);
	if (chroma > 0 && !rounded.inGamut(target, { epsilon: 0 })) {
		// Near the sRGB blue cusp, reducing chroma can temporarily move
		// farther out of gamut. Try the adjacent hue grid points first.
		for (const offset of [-0.01, 0.01]) {
			const next = Number(((hue + offset + 360) % 360).toFixed(2)) % 360;
			rounded.coords[2] = next;
			if (rounded.inGamut(target, { epsilon: 0 })) {
				hue = next;
				break;
			}
		}
		rounded.coords[2] = hue;
		if (!rounded.inGamut(target, { epsilon: 0 })) {
			let low = 0,
				high = Math.min(10000, Math.round(chroma * 10000));
			while (high - low > 1) {
				const mid = Math.floor((low + high) / 2);
				rounded.coords[1] = mid / 10000;
				if (rounded.inGamut(target, { epsilon: 0 })) low = mid;
				else high = mid;
			}
			chroma = low / 10000;
		}
	}
	const opacity = Number(color.alpha.toFixed(3));
	const alpha = opacity < 1 ? ` / ${opacity}` : "";
	return `oklch(${lightness}% ${chroma} ${chroma === 0 ? 0 : hue}${alpha})`;
}

export function serializeColors(tokens: Record<string, string>, gamut?: Gamut) {
	return Object.entries(tokens)
		.map(([name, value]) => {
			const css = value.startsWith("oklch(")
				? formatOklch(value, gamut)
				: value;
			return `  --${name}: ${css};`;
		})
		.join("\n");
}

// Standard shadcn uses the same primary variable for fills and text.
// Scope the extra utility rules to the theme selector used by the export.
export const brandKeys = ["primary-text", "primary-hover"] as const;
export function brandRules(selectors: string[]) {
	const scope =
		selectors.length === 1 ? selectors[0] : ":is(" + selectors.join(", ") + ")";
	return [
		scope + " .text-primary {",
		"\tcolor: var(--primary-text, var(--primary));",
		"}",
		scope + ' [class~="hover:bg-primary/90"]:hover,',
		scope + ' a[class~="[a&]:hover:bg-primary/90"]:hover {',
		"\tbackground-color: var(--primary-hover, var(--primary));",
		"}",
	].join("\n");
}

export function serializeTheme(
	theme: ModePair<Record<string, string>>,
	wide?: ModePair<Record<string, string>>,
) {
	const rules = (pair: typeof theme, gamut: Gamut) =>
		":root {\n" +
		serializeColors(pair.light, gamut) +
		"\n}\n.dark {\n" +
		serializeColors(pair.dark, gamut) +
		"\n}";
	const extra =
		theme.light["primary-text"] && !theme.light["primary-active"]
			? "\n" + brandRules([":root", ".dark"])
			: "";
	if (!wide) return rules(theme, "srgb") + extra;
	return (
		rules(theme, "srgb") +
		"\n@supports (color: color(display-p3 1 0 0)) {\n@media (color-gamut: p3) {\n" +
		rules(wide, "p3") +
		"\n}\n}" +
		extra
	);
}
