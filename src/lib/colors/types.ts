import type { ArrayOf12 } from "#/lib/colors/radix-data";

export * from "#/lib/colors/radix-data";

export type Appearance = "light" | "dark";

export type Gamut = "srgb" | "p3";

export type ChartStyle = "categorical" | "monochromatic" | "diverging";

export type ModePair<T> = { light: T; dark: T };

export interface ColorOptions {
	appearance: Appearance;
	accent: string;
	gray: string;
	background: string;
	gamut?: Gamut;
	/** Fraction of the Radix hue variation to retain, from zero to one. */
	hueVariation?: number;
}

export interface GeneratedColors {
	accentScale: ArrayOf12<string>;
	grayScale: ArrayOf12<string>;
	accentScaleAlpha: ArrayOf12<string>;
	grayScaleAlpha: ArrayOf12<string>;
	accentContrast: string;
	accentSurface: string;
	graySurface: string;
	background: string;
	appleRed: string;
	gamut?: Gamut;
}

export interface MappingOptions {
	/** Keep step 9 for button fills and emit independent link and hover colors. */
	preserveBrandColor?: boolean;
	chartStyle?: ChartStyle;
}

export function twelve<T>(make: (index: number) => T): ArrayOf12<T> {
	return Array.from({ length: 12 }, (_, i) => make(i)) as ArrayOf12<T>;
}
