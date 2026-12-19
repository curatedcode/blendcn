import Color from "colorjs.io";
import type { colorMappings } from "#/components/color-field/types";
import { composite, lch, mapGamut } from "#/lib/colors/gamut-mapping";
import { generateChartColors } from "#/lib/colors/generate-chart-colors";
import { referenceScales } from "#/lib/colors/reference-scales";
import {
	black,
	contrast,
	foreground,
	resolveContrast,
	white,
} from "#/lib/colors/resolve-contrast";
import { serializeColor as css } from "#/lib/colors/serialize-colors";
import type {
	Appearance,
	GeneratedColors,
	MappingOptions,
	ModePair,
} from "#/lib/colors/types";

export type OutputColors = Record<keyof typeof colorMappings, string>;

function resolveMode(
	colors: GeneratedColors,
	mode: Appearance,
	options: MappingOptions,
	enhanced: boolean,
) {
	const gamut = colors.gamut ?? "srgb";
	const accent = colors.accentScale.map((value) => new Color(value));
	const gray = colors.grayScale.map((value) => new Color(value));
	const background = new Color(colors.background);
	let card = composite(new Color(colors.graySurface), background, gamut);
	const red = referenceScales(mode).find((row) => row.name === "red")?.scale;
	if (!red) throw new Error("Missing Radix red scale");
	let destructive = mapGamut(red[8], gamut);
	if (!enhanced && mode === "light") {
		destructive = resolveContrast(destructive, [white], 4.5, gamut, 0.9);
		destructive = resolveContrast(
			destructive,
			[background, card, gray[0]],
			4.5,
			gamut,
		);
	}
	if (!enhanced && mode === "dark") {
		// Preserve the canvas. Keep red readable both as text and under a white hover label.
		const surfaces = [background, gray[0], card];
		const preferred = resolveContrast(destructive, surfaces, 4.5, gamut);
		const passes = (fill: Color) =>
			surfaces.every(
				(base) => contrast(white, composite(fill, base, gamut, 0.9)) >= 4.51,
			);
		if (passes(preferred)) destructive = preferred;
		else {
			destructive = resolveContrast(
				destructive,
				[background, gray[0]],
				4.5,
				gamut,
			);
			if (contrast(destructive, card) < 4.51)
				card = resolveContrast(card, [destructive], 4.5, gamut);
		}
	}
	const bases = [background, card, gray[0]];
	const text = (seed: Color, on = bases) =>
		resolveContrast(seed, on, 4.5, gamut);
	const marker = (seed: Color, on = bases, opacity = 1) =>
		resolveContrast(seed, on, 3, gamut, opacity);
	const preserve = enhanced || options.preserveBrandColor;
	let primary = preserve ? accent[8] : text(accent[8]);
	const states = (fill: Color) => [
		fill,
		...bases.map((base) => composite(fill, base, gamut, 0.9)),
	];
	let label = foreground(preserve ? [primary] : states(primary), [
		new Color(colors.accentContrast),
	]);
	if (
		!preserve &&
		states(primary).some((fill) => contrast(label, fill) < 4.51)
	) {
		const endpoint =
			contrast(white, background) > contrast(black, background) ? white : black;
		for (let i = 1; i <= 40; i++) {
			const next = mapGamut(
				Color.mix(primary, endpoint, i / 40, { space: "oklab" }),
				gamut,
			);
			const fills = states(next);
			const candidate = foreground(fills);
			if (
				fills.every((fill) => contrast(candidate, fill) >= 4.51) &&
				bases.every((base) => contrast(next, base) >= 4.51)
			) {
				primary = next;
				label = candidate;
				break;
			}
		}
	}
	const charts = generateChartColors(
		accent[8],
		bases,
		options.chartStyle ?? "categorical",
		gamut,
	);
	const ring = marker(accent[7], bases, enhanced ? 1 : 0.5);
	const secondaryBases = [
		gray[3],
		...bases.map((base) => composite(gray[3], base, gamut, 0.8)),
	];
	const tokens: OutputColors = {
		background: colors.background,
		foreground: css(text(gray[11])),
		card: css(card),
		"card-foreground": css(text(gray[11], [card])),
		popover: css(gray[0]),
		"popover-foreground": css(text(gray[11], [gray[0]])),
		primary: css(primary),
		"primary-foreground": css(label),
		secondary: css(gray[3]),
		"secondary-foreground": css(text(gray[11], secondaryBases)),
		muted: css(gray[1]),
		"muted-foreground": css(text(gray[10], [...bases, gray[1]])),
		accent: css(accent[3]),
		"accent-foreground": css(
			text(accent[11], [
				accent[3],
				...bases.map((base) => composite(accent[3], base, gamut, 0.5)),
			]),
		),
		destructive: css(destructive),
		border: css(gray[5]),
		input: css(marker(gray[6])),
		ring: css(ring),
		"chart-1": css(charts[0]),
		"chart-2": css(charts[1]),
		"chart-3": css(charts[2]),
		"chart-4": css(charts[3]),
		"chart-5": css(charts[4]),
		sidebar: css(gray[1]),
		"sidebar-foreground": css(text(gray[11], [gray[1]])),
		"sidebar-primary": css(accent[8]),
		"sidebar-primary-foreground": css(foreground([accent[8]])),
		"sidebar-accent": css(accent[3]),
		"sidebar-accent-foreground": css(text(accent[11], [accent[3]])),
		"sidebar-border": css(gray[5]),
		"sidebar-ring": css(marker(accent[7], [gray[1]], enhanced ? 1 : 0.5)),
		"scrollbar-thumb": css(gray[5]),
		"scrollbar-thumb-hover": css(gray[6]),
		"scrollbar-thumb-active": css(gray[7]),
	};
	return {
		tokens,
		primary,
		label,
		destructive,
		ring,
		accent,
		gamut,
		text,
		marker,
	};
}

// A picker update usually reuses the other appearance. Snapshot inputs and
// copy outputs because the editor can change individual values in place.
const standardCache = new WeakMap<
	GeneratedColors,
	{ signature: string; tokens: OutputColors }
>();
function standardMode(
	colors: GeneratedColors,
	mode: Appearance,
	options: MappingOptions,
) {
	const signature = JSON.stringify([
		mode,
		options.chartStyle,
		options.preserveBrandColor,
		colors.gamut,
		colors.background,
		colors.graySurface,
		colors.accentContrast,
		colors.grayScale,
		colors.accentScale,
	]);
	const cached = standardCache.get(colors);
	if (cached?.signature === signature) return { ...cached.tokens };
	const { tokens, primary, label, accent, text, gamut } = resolveMode(
		colors,
		mode,
		options,
		false,
	);
	if (options.preserveBrandColor) {
		let hover = resolveContrast(accent[9], [label], 4.5, gamut);
		if (primary.deltaEOK(hover) < 0.025) {
			// Move away from the label when the normal hover would lose contrast.
			const [l, c, h] = lch(primary);
			const offset =
				contrast(white, primary) > contrast(black, primary) ? -0.055 : 0.055;
			hover = resolveContrast(
				new Color("oklch", [l + offset, c, h]),
				[label],
				4.5,
				gamut,
			);
		}
		Object.assign(tokens, {
			"primary-text": css(text(primary)),
			"primary-hover": css(hover),
		});
	}
	standardCache.set(colors, { signature, tokens });
	return { ...tokens };
}

export function generatePaletteMappings(
	colors: ModePair<GeneratedColors>,
	options: MappingOptions = {},
): ModePair<OutputColors> {
	return {
		light: standardMode(colors.light, "light", options),
		dark: standardMode(colors.dark, "dark", options),
	};
}

function enhancedMode(
	colors: GeneratedColors,
	mode: Appearance,
	options: MappingOptions,
) {
	const {
		tokens,
		primary,
		label,
		destructive,
		ring,
		accent,
		gamut,
		text,
		marker,
	} = resolveMode(colors, mode, options, true);
	const [l, c, h] = lch(primary);
	const direction =
		l > 0.85
			? -1
			: l < 0.15
				? 1
				: contrast(label, white) > contrast(label, black)
					? 1
					: -1;
	function state(amount: number) {
		const candidate = new Color("oklch", [l + amount * direction, c, h]);
		return css(resolveContrast(candidate, [label], 4.5, gamut));
	}
	return {
		...tokens,
		"primary-hover": state(0.045),
		"primary-active": state(0.085),
		"primary-text": css(text(primary)),
		"primary-subtle": css(accent[2]),
		"primary-border": css(marker(accent[6])),
		"primary-focus": css(ring),
		"destructive-foreground": css(foreground([destructive])),
		"destructive-text": css(text(destructive)),
	};
}

export function generateEnhancedPaletteMappings(
	colors: ModePair<GeneratedColors>,
	options: MappingOptions = {},
) {
	return {
		light: enhancedMode(colors.light, "light", options),
		dark: enhancedMode(colors.dark, "dark", options),
	};
}
