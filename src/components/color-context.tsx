import * as React from "react";
import { useColorPreferences } from "#/hooks/use-color-preferences";
import { usePaletteMappings } from "#/hooks/use-palette-mappings";
import { generateColors } from "#/lib/colors/generate-colors";
import { generatePaletteMappings } from "#/lib/colors/generate-palette-mappings";
import { getColorCss, previewStyles } from "#/lib/colors/preview-styles";

export type { GeneratedColors } from "#/lib/colors/preview-styles";

const ColorContext = React.createContext<ReturnType<
	typeof useColorContextValue
> | null>(null);

export function useColorContext() {
	const context = React.useContext(ColorContext);
	if (!context)
		throw new Error("Component must be wrapped in <ColorContextProvider />");
	return context;
}

function useColorContextValue() {
	const {
		mode,
		light,
		dark,
		preserveBrandColor,
		setPreserveBrandColor,
		setAccentValue,
		setGrayValue,
		setBgValue,
	} = useColorPreferences();
	const active = mode === "dark" ? dark : light;
	const lightColors = React.useMemo(
		() => generateColors({ appearance: "light", ...light }),
		[light],
	);
	const darkColors = React.useMemo(
		() => generateColors({ appearance: "dark", ...dark }),
		[dark],
	);
	const paletteStylesObject = React.useMemo(
		() => ({ light: lightColors, dark: darkColors }),
		[lightColors, darkColors],
	);
	const defaultMappings = React.useMemo(
		() => generatePaletteMappings(paletteStylesObject, { preserveBrandColor }),
		[paletteStylesObject, preserveBrandColor],
	);
	const { paletteMappings, setPaletteMappings } =
		usePaletteMappings(defaultMappings);
	const paletteStyles = React.useMemo(
		() => previewStyles(paletteStylesObject, paletteMappings),
		[paletteStylesObject, paletteMappings],
	);
	const paletteStylesElementRef = React.useRef<HTMLStyleElement>(null);

	return React.useMemo(
		() => ({
			result: paletteStylesObject[mode],
			accentValue: active.accent,
			grayValue: active.gray,
			bgValue: active.background,
			setAccentValue,
			setGrayValue,
			setBgValue,
			preserveBrandColor,
			setPreserveBrandColor,
			paletteStyles,
			paletteStylesObject,
			paletteStylesElementRef,
			getColorCss,
			defaultMappings,
			paletteMappings,
			setPaletteMappings,
		}),
		[
			mode,
			active,
			setAccentValue,
			setGrayValue,
			setBgValue,
			preserveBrandColor,
			setPreserveBrandColor,
			paletteStyles,
			paletteStylesObject,
			defaultMappings,
			paletteMappings,
			setPaletteMappings,
		],
	);
}

export function ColorContextProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const value = useColorContextValue();
	return (
		<ColorContext.Provider value={value}>
			<style id="palette-styles" ref={value.paletteStylesElementRef}>
				{value.paletteStyles}
			</style>
			{children}
		</ColorContext.Provider>
	);
}
