import type { generateColors } from "./generate-colors";
import type { generatePaletteMappings } from "./generate-palette-mappings";
import { brandRules, serializeColors } from "./serialize-colors";

export type GeneratedColors = ReturnType<typeof generateColors>;
type Mappings = ReturnType<typeof generatePaletteMappings>;

function scaleCss(name: string, scale: readonly string[]) {
	return scale
		.map((color, index) => `  --${name}-${index + 1}: ${color};`)
		.join("\n");
}

function paletteCss(selector: string, colors: GeneratedColors) {
	return [
		`${selector} {`,
		scaleCss("primary", colors.accentScale),
		`  --primary-surface: ${colors.accentSurface};`,
		scaleCss("gray", colors.grayScale),
		`  --gray-surface: ${colors.graySurface};`,
		...(selector === ":root"
			? ["  --apple-red: oklch(0.5938 0.2332 24.68);"]
			: []),
		"}",
	].join("\n");
}

export function previewStyles(
	colors: { light: GeneratedColors; dark: GeneratedColors },
	mappings: Mappings,
) {
	return [
		paletteCss(":root", colors.light),
		paletteCss(".dark", colors.dark),
		getColorCss({ isDarkMode: false, mappings: mappings.light }),
		getColorCss({ isDarkMode: true, mappings: mappings.dark }),
		"primary-text" in mappings.light ? brandRules([":root", ".dark"]) : "",
	]
		.join("\n")
		.trim();
}

// Keep both public call signatures for existing export and preview consumers.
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

export function getColorCss(
	params:
		| GetColorCssParams
		| {
				isDarkMode: boolean;
				mappings: Mappings["light"];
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
