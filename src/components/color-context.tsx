import * as React from "react";
import { useTheme } from "#/components/theme-provider";
import { useSessionStorage } from "#/hooks/use-session-storage";
import { generateColors } from "#/lib/colors/generate-colors";
import { generatePaletteMappings } from "#/lib/colors/generate-palette-mappings";
import { brandRules, serializeColors } from "#/lib/colors/serialize-colors";

type ColorContextType = {
	preserveBrandColor: boolean;
	setPreserveBrandColor: React.Dispatch<React.SetStateAction<boolean>>;
	result: ReturnType<typeof generateColors>;
	accentValue: string;
	grayValue: string;
	bgValue: string;
	setAccentValue: React.Dispatch<React.SetStateAction<string>>;
	setGrayValue: React.Dispatch<React.SetStateAction<string>>;
	setBgValue: React.Dispatch<React.SetStateAction<string>>;
	paletteStyles: string;
	paletteStylesObject: { light: GeneratedColors; dark: GeneratedColors };
	getColorCss: typeof getColorCss;
	paletteStylesElementRef: React.RefObject<HTMLStyleElement | null>;
	defaultMappings: ReturnType<typeof generatePaletteMappings>;
	paletteMappings: ReturnType<typeof generatePaletteMappings>;
	/** Needs to be a color value, hex/hsl/oklch etc. */
	setPaletteMappings: React.Dispatch<
		React.SetStateAction<ReturnType<typeof generatePaletteMappings>>
	>;
};

const ColorContext = React.createContext<ColorContextType | null>(null);

export function useColorContext() {
	const context = React.useContext(ColorContext);

	if (!context) {
		throw new Error("Component must be wrapped in <ColorContextProvider />");
	}

	return context;
}

interface ColorContextProviderProps {
	children: React.ReactNode;
}

export function ColorContextProvider({ children }: ColorContextProviderProps) {
	const { resolvedTheme } = useTheme();

	const getEffectiveTheme = React.useCallback(() => {
		if (typeof window === "undefined") return "light";

		if (resolvedTheme === "light" || resolvedTheme === "dark")
			return resolvedTheme;

		if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
			return "dark";
		}

		return "light";
	}, [resolvedTheme]);

	const effectiveTheme = getEffectiveTheme();

	// Session storage hooks with initial palette fallbacks
	const [lightAccentValue, setLightAccentValue] = useSessionStorage(
		"colors/light/accent",
		"#1B115B",
		{ initializeWithValue: false },
	);
	const [lightGrayValue, setLightGrayValue] = useSessionStorage(
		"colors/light/gray",
		"#8B8D98",
		{ initializeWithValue: false },
	);
	const [lightBgValue, setLightBgValue] = useSessionStorage(
		"colors/light/background",
		"#FFFFFF",
		{ initializeWithValue: false },
	);

	const [darkAccentValue, setDarkAccentValue] = useSessionStorage(
		"colors/dark/accent",
		"#1B115B",
		{ initializeWithValue: false },
	);
	const [darkGrayValue, setDarkGrayValue] = useSessionStorage(
		"colors/dark/gray",
		"#8B8D98",
		{ initializeWithValue: false },
	);
	const [darkBgValue, setDarkBgValue] = useSessionStorage(
		"colors/dark/background",
		"#111111",
		{ initializeWithValue: false },
	);

	const lightModeResult = React.useMemo(
		() =>
			generateColors({
				appearance: "light",
				accent: lightAccentValue,
				gray: lightGrayValue,
				background: lightBgValue,
			}),
		[lightAccentValue, lightGrayValue, lightBgValue],
	);

	const darkModeResult = React.useMemo(
		() =>
			generateColors({
				appearance: "dark",
				accent: darkAccentValue,
				gray: darkGrayValue,
				background: darkBgValue,
			}),
		[darkAccentValue, darkGrayValue, darkBgValue],
	);

	const [preserveBrandColor, setPreserveBrandColor] = useSessionStorage(
		"colors/preserveBrandColor",
		false,
		{ initializeWithValue: false },
	);
	const defaultMappings = React.useMemo(
		() =>
			generatePaletteMappings(
				{ light: lightModeResult, dark: darkModeResult },
				{ preserveBrandColor },
			),
		[lightModeResult, darkModeResult, preserveBrandColor],
	);
	const [paletteMappings, setPaletteMappings] = React.useState(defaultMappings);

	const result = effectiveTheme === "dark" ? darkModeResult : lightModeResult;

	const accentValue =
		effectiveTheme === "dark" ? darkAccentValue : lightAccentValue;
	const grayValue = effectiveTheme === "dark" ? darkGrayValue : lightGrayValue;
	const bgValue = effectiveTheme === "dark" ? darkBgValue : lightBgValue;

	const setAccentValue =
		effectiveTheme === "dark" ? setDarkAccentValue : setLightAccentValue;
	const setGrayValue =
		effectiveTheme === "dark" ? setDarkGrayValue : setLightGrayValue;
	const setBgValue =
		effectiveTheme === "dark" ? setDarkBgValue : setLightBgValue;

	const { stylesheet, styleObject } = React.useMemo(
		() =>
			getNewPreviewStyles({
				mappings: paletteMappings,
				lightColors: lightModeResult,
				darkColors: darkModeResult,
			}),
		[darkModeResult, lightModeResult, paletteMappings],
	);

	const paletteStylesElementRef = React.useRef<HTMLStyleElement>(null);

	const memoValues = React.useMemo(
		() => ({
			result,
			accentValue,
			grayValue,
			bgValue,
			setAccentValue,
			setGrayValue,
			setBgValue,
			paletteStyles: stylesheet,
			paletteStylesObject: styleObject,
			getColorCss,
			paletteStylesElementRef,
			preserveBrandColor,
			setPreserveBrandColor,
			defaultMappings,
			paletteMappings,
			setPaletteMappings,
		}),
		[
			result,
			accentValue,
			grayValue,
			bgValue,
			setAccentValue,
			setGrayValue,
			setBgValue,
			stylesheet,
			styleObject,
			preserveBrandColor,
			setPreserveBrandColor,
			defaultMappings,
			paletteMappings,
		],
	);

	// Preserve explicit user overrides while recomputing generated defaults.
	const previousDefaults = React.useRef(defaultMappings);
	React.useEffect(() => {
		const previous = previousDefaults.current;
		previousDefaults.current = defaultMappings;
		if (previous === defaultMappings) return;
		setPaletteMappings((current) => {
			const next = {
				light: { ...defaultMappings.light },
				dark: { ...defaultMappings.dark },
			};
			for (const mode of ["light", "dark"] as const) {
				for (const key of Object.keys(
					previous[mode],
				) as (keyof typeof current.light)[]) {
					if (key in next[mode] && current[mode][key] !== previous[mode][key])
						next[mode][key] = current[mode][key];
				}
			}
			return next;
		});
	}, [defaultMappings]);

	return (
		<ColorContext.Provider value={memoValues}>
			<style
				id="palette-styles"
				ref={paletteStylesElementRef}
				suppressHydrationWarning
			>
				{stylesheet}
			</style>
			{children}
		</ColorContext.Provider>
	);
}

interface GetNewPreviewStylesParams {
	mappings: ReturnType<typeof generatePaletteMappings>;
	lightColors: GeneratedColors;
	darkColors: GeneratedColors;
}

const getNewPreviewStyles = ({
	mappings,
	lightColors,
	darkColors,
}: GetNewPreviewStylesParams) => {
	const lightColorsCss = getColorCss({
		isDarkMode: false,
		mappings: mappings.light,
	});
	const darkColorsCss = getColorCss({
		isDarkMode: true,
		mappings: mappings.dark,
	});
	return {
		stylesheet: `
:root {
  --primary-1: ${lightColors.accentScale[0]};
  --primary-2: ${lightColors.accentScale[1]};
  --primary-3: ${lightColors.accentScale[2]};
  --primary-4: ${lightColors.accentScale[3]};
  --primary-5: ${lightColors.accentScale[4]};
  --primary-6: ${lightColors.accentScale[5]};
  --primary-7: ${lightColors.accentScale[6]};
  --primary-8: ${lightColors.accentScale[7]};
  --primary-9: ${lightColors.accentScale[8]};
  --primary-10: ${lightColors.accentScale[9]};
  --primary-11: ${lightColors.accentScale[10]};
  --primary-12: ${lightColors.accentScale[11]};
	--primary-surface: ${lightColors.accentSurface};

  --gray-1: ${lightColors.grayScale[0]};
  --gray-2: ${lightColors.grayScale[1]};
  --gray-3: ${lightColors.grayScale[2]};
  --gray-4: ${lightColors.grayScale[3]};
  --gray-5: ${lightColors.grayScale[4]};
  --gray-6: ${lightColors.grayScale[5]};
  --gray-7: ${lightColors.grayScale[6]};
  --gray-8: ${lightColors.grayScale[7]};
  --gray-9: ${lightColors.grayScale[8]};
  --gray-10: ${lightColors.grayScale[9]};
  --gray-11: ${lightColors.grayScale[10]};
  --gray-12: ${lightColors.grayScale[11]};
	--gray-surface: ${lightColors.graySurface};

	--apple-red: oklch(0.5938 0.2332 24.68);
}

.dark {
  --primary-1: ${darkColors.accentScale[0]};
  --primary-2: ${darkColors.accentScale[1]};
  --primary-3: ${darkColors.accentScale[2]};
  --primary-4: ${darkColors.accentScale[3]};
  --primary-5: ${darkColors.accentScale[4]};
  --primary-6: ${darkColors.accentScale[5]};
  --primary-7: ${darkColors.accentScale[6]};
  --primary-8: ${darkColors.accentScale[7]};
  --primary-9: ${darkColors.accentScale[8]};
  --primary-10: ${darkColors.accentScale[9]};
  --primary-11: ${darkColors.accentScale[10]};
  --primary-12: ${darkColors.accentScale[11]};
	--primary-surface: ${darkColors.accentSurface};

  --gray-1: ${darkColors.grayScale[0]};
  --gray-2: ${darkColors.grayScale[1]};
  --gray-3: ${darkColors.grayScale[2]};
  --gray-4: ${darkColors.grayScale[3]};
  --gray-5: ${darkColors.grayScale[4]};
  --gray-6: ${darkColors.grayScale[5]};
  --gray-7: ${darkColors.grayScale[6]};
  --gray-8: ${darkColors.grayScale[7]};
  --gray-9: ${darkColors.grayScale[8]};
  --gray-10: ${darkColors.grayScale[9]};
  --gray-11: ${darkColors.grayScale[10]};
  --gray-12: ${darkColors.grayScale[11]};
	--gray-surface: ${darkColors.graySurface};
}

${lightColorsCss}
${darkColorsCss}
${"primary-text" in mappings.light ? brandRules([":root", ".dark"]) : ""}
  `.trim(),
		styleObject: {
			light: lightColors,
			dark: darkColors,
		},
	};
};

export type GeneratedColors = ReturnType<typeof generateColors>;

interface GetColorCssParams {
	isDarkMode: boolean;
	gray: {
		scale: GeneratedColors["accentScale"];
		contrast: GeneratedColors["accentContrast"];
		surface: GeneratedColors["accentSurface"];
	};
	accent: {
		scale: GeneratedColors["accentScale"];
		contrast: GeneratedColors["accentContrast"];
		surface: GeneratedColors["accentSurface"];
	};
	background: string;
}

function getColorCss(
	params:
		| GetColorCssParams
		| {
				isDarkMode: boolean;
				mappings: ReturnType<typeof generatePaletteMappings>["light"];
		  },
) {
	const selector = params.isDarkMode ? ".dark" : ":root";
	if ("mappings" in params)
		return `${selector} {\n${serializeColors(params.mappings)}\n}`;
	const { accent, background, gray } = params;

	return `
${selector} {
  --background: ${background};

  --foreground: ${gray.scale[11]};

  --card: ${gray.surface};
  --card-foreground: ${gray.scale[11]};

  --popover: ${gray.scale[2]};
  --popover-foreground: ${gray.scale[11]};

  --primary: ${accent.scale[8]};
  --primary-foreground: ${accent.contrast};
  
  --secondary: ${gray.scale[3]};
  --secondary-foreground: ${gray.scale[11]};

  --muted: ${gray.scale[1]};
  --muted-foreground: ${gray.scale[10]};

  --accent: ${accent.scale[4]};
  --accent-foreground: ${gray.scale[11]};

  --destructive: var(--apple-red);

  --border: ${gray.scale[5]};
  --input: ${gray.scale[2]};
  --ring: ${accent.scale[7]};

  --chart-1: ${accent.scale[8]};
  --chart-2: ${accent.scale[4]};
  --chart-3: ${gray.scale[3]};
  --chart-4: ${accent.scale[9]};
  --chart-5: ${gray.scale[6]};

  --sidebar: ${gray.scale[1]};
  --sidebar-foreground: ${gray.scale[10]};

  --sidebar-primary: ${accent.scale[9]};
  --sidebar-primary-foreground: ${gray.scale[11]};

  --sidebar-accent: ${accent.scale[4]};
  --sidebar-accent-foreground: ${gray.scale[11]};

  --sidebar-border: ${gray.scale[6]};
  --sidebar-ring: ${accent.scale[7]};

	--primary-surface: ${accent.surface};
	--gray-surface: ${gray.surface};

	--scrollbar-thumb: ${gray.scale[5]};
	--scrollbar-thumb-hover: ${gray.scale[6]};
	--scrollbar-thumb-active: ${gray.scale[7]};
}
  `.trim();
}
