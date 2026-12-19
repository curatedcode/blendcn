import Color from "colorjs.io";
import type { useColorContext } from "#/components/color-context";
import {
	scrollbarCssVariables,
	shadcnCssVariables,
} from "#/components/color-field/types";
import {
	brandKeys,
	brandRules,
	formatOklch,
} from "#/lib/colors/serialize-colors";

type TabIndentationType = {
	type: "tab";
};

type SpaceIndentationType = {
	type: "space";
	size: 2 | 4;
};

type IndentationType = TabIndentationType | SpaceIndentationType;

export type GenerateUserColorsCssArgs<
	T extends (typeof supportedThemes)[number]["value"],
> = {
	theme: T;
	includeSupportsMediaQuery: boolean;
	includeThemeInlineVariables: boolean;
	indentation: IndentationType;
	darkModeVariant?: T extends "dark" | "both"
		? (typeof supportedDarkVariants)[number]["value"]
		: undefined;
	uppercaseHex: boolean;
	paletteMappings: ReturnType<typeof useColorContext>["paletteMappings"];
	colorFormat: (typeof supportedColorFormats)[number]["value"];
	includeScrollbarStyling: boolean;
};

export function generateUserColorsCss<
	T extends (typeof supportedThemes)[number]["value"],
>({
	theme,
	includeSupportsMediaQuery,
	includeThemeInlineVariables,
	indentation,
	darkModeVariant,
	uppercaseHex,
	paletteMappings,
	colorFormat,
	includeScrollbarStyling,
}: GenerateUserColorsCssArgs<T>) {
	let darkModeSelector =
		darkModeVariant === "class"
			? ".dark"
			: darkModeVariant === "data-attribute"
				? "[data-theme='dark']"
				: null;

	if (colorFormat === "oklch" && includeSupportsMediaQuery) {
		console.warn(
			"Args combination of colorFormat='oklch' and includeSupportsMediaQuery=true produce the same output. Omitting supportsMediaQuery",
		);
	}

	if (colorFormat !== "hex" && uppercaseHex) {
		console.warn("uppercaseHex=true is only valid with colorFormat='hex'");
	}

	const selectors: { selector: string; theme: "light" | "dark" }[] = [];

	switch (theme) {
		case "light": {
			selectors.push({ selector: ":root", theme: "light" });
			break;
		}
		case "dark": {
			if (!darkModeSelector) {
				darkModeSelector = ".dark";
				console.warn("Dark mode variant is required for dark/both themes");
			}
			selectors.push({ selector: darkModeSelector, theme: "dark" });
			break;
		}
		case "both": {
			if (!darkModeSelector) {
				darkModeSelector = ".dark";
				console.warn(
					"Dark mode variant is required for dark/both themes. Defaulting to '.dark'",
				);
			}
			selectors.push({ selector: ":root", theme: "light" });
			selectors.push({ selector: darkModeSelector, theme: "dark" });
			break;
		}
	}

	const branded = selectors.every(
		({ theme }) =>
			"primary-text" in paletteMappings[theme] &&
			!("primary-active" in paletteMappings[theme]),
	);
	const colorVariables = [
		...shadcnCssVariables,
		...(includeScrollbarStyling ? scrollbarCssVariables : []),
		...(branded ? brandKeys : []),
	];
	const tokenValue = (theme: "light" | "dark", key: string) => {
		const tokens: Record<string, string> = paletteMappings[theme];
		return tokens[key];
	};

	// this is ugly but if we don't do it then we get our output has awkward indentation. (same for the others below)
	const colorValuesCss = selectors
		.map(({ selector, theme }) =>
			[
				`${selector} {`,
				includeThemeInlineVariables &&
					selector === ":root" &&
					"\t--radius: 0.625rem;",
				...colorVariables.map((key) => {
					let color = tokenValue(theme, key);

					if (color === "" || !color) {
						throw new Error(
							`Invalid color value for ${key} in theme ${theme}. Received ${color}.`,
						);
					}

					if (colorFormat === "hex") {
						color = new Color(color)
							.to("srgb")
							.toString({ format: "hex", collapse: false });
						if (uppercaseHex) {
							color = color.charAt(0) === "#" ? color.toUpperCase() : color;
						} else {
							color = color.toLowerCase();
						}
					} else if (colorFormat === "oklch") {
						color = formatOklch(color);
					} else {
						color = new Color(color).to(colorFormat).toString({ precision: 9 });
					}

					return `\t--${key}: ${color};`;
				}),
				"}",
			]
				.filter((v): v is string => Boolean(v))
				.join("\n"),
		)
		.join("\n\n");

	const shouldIncludeSupportsMediaQuery =
		includeSupportsMediaQuery && colorFormat !== "oklch";

	const supportsMediaQueryCss = shouldIncludeSupportsMediaQuery
		? [
				"@supports (color: color(display-p3 1 1 1)) {",
				"\t@media (color-gamut: p3) {",
				...selectors.map(({ selector, theme }) =>
					[
						`\t\t${selector} {`,
						...colorVariables.map((key) => {
							const color = tokenValue(theme, key);

							if (color === "" || !color) {
								throw new Error(
									`Invalid color value for ${key} in theme ${theme}. Received ${color}.`,
								);
							}

							return `\t\t\t--${key}: ${formatOklch(color)};`;
						}),
						"\t\t}",
					].join("\n"),
				),
				"\t}",
				"}",
			].join("\n")
		: null;

	const themeInlineVariables = [
		"@theme inline {",
		"\t--radius-sm: calc(var(--radius) - 4px);",
		"\t--radius-md: calc(var(--radius) - 2px);",
		"\t--radius-lg: var(--radius);",
		"\t--radius-xl: calc(var(--radius) + 4px);",
		...colorVariables.map((key) => `\t--color-${key}: var(--${key});`),
		"}",
	].join("\n");

	const shadcnBaseLayerCss = [
		"\t* {",
		"\t\t@apply border-border outline-ring/50;",
		"\t}",
		"",
		"\tbody {",
		"\t\t@apply bg-background text-foreground;",
		"\t}",
	];

	const scrollbarBaseLayerCss = [
		"\t*:not(body):not(html)::-webkit-scrollbar {",
		"\t\twidth: 10px;",
		"\t\theight: 10px;",
		"\t}",
		"",
		"\t*:not(body):not(html)::-webkit-scrollbar-track {",
		"\t\tbackground: transparent;",
		"\t\tborder-radius: inherit;",
		"\t}",
		"",
		"\t*:not(body):not(html)::-webkit-scrollbar-thumb {",
		"\t\tbackground: var(--scrollbar-thumb);",
		"\t\tborder-radius: 9999px;",
		"\t\tborder: 2px solid transparent;",
		"\t\tbackground-clip: padding-box;",
		"\t\ttransition-property: background-color;",
		"\t\ttransition-timing-function: var(--tw-ease, var(--default-transition-timing-function));",
		"\t\ttransition-duration: var(--tw-duration, var(--default-transition-duration));",
		"\t}",
		"",
		"\t*:not(body):not(html)::-webkit-scrollbar-thumb:hover {",
		"\t\tbackground: var(--scrollbar-thumb-hover);",
		"\t\tborder: 2px solid transparent;",
		"\t\tbackground-clip: padding-box;",
		"\t}",
		"",
		"\t*:not(body):not(html)::-webkit-scrollbar-thumb:active {",
		"\t\tbackground: var(--scrollbar-thumb-active);",
		"\t\tborder: 2px solid transparent;",
		"\t\tbackground-clip: padding-box;",
		"\t}",
		"",
		"\t*:not(body):not(html)::-webkit-scrollbar-corner {",
		"\t\tbackground: inherit;",
		"\t\tborder-radius: inherit;",
		"\t}",
		"",
		"\t*:not(body):not(html)::-webkit-scrollbar-button {",
		"\t\tdisplay: none;",
		"\t}",
	];

	const baseLayerCss = [
		"@layer base {",
		...(includeThemeInlineVariables ? shadcnBaseLayerCss : []),
		includeThemeInlineVariables && includeScrollbarStyling && "",
		...(includeScrollbarStyling ? scrollbarBaseLayerCss : []),
		"}",
	]
		.filter((v): v is string => {
			if (v === "") return true;
			return Boolean(v);
		})
		.join("\n");

	const cssToFormat: string[] = [
		includeThemeInlineVariables && themeInlineVariables,
		colorValuesCss,
		supportsMediaQueryCss,
		branded && brandRules(selectors.map((row) => row.selector)),
		(includeThemeInlineVariables || includeScrollbarStyling) && baseLayerCss,
	].filter((v): v is string => Boolean(v));

	return formatCode(cssToFormat.join("\n\n"), indentation);
}

function formatCode(code: string, indentation: IndentationType) {
	const lines = code.split("\n");
	const newIndentChar =
		indentation.type === "tab" ? "\t" : " ".repeat(indentation.size);

	return lines
		.map((line) => {
			if (line === "") return line;
			const trimmed = line.trimStart();
			const leadingWhitespace = line.substring(0, line.length - trimmed.length);

			const indentLevel = (leadingWhitespace.match(/\t/g) || []).length;

			return newIndentChar.repeat(indentLevel) + trimmed;
		})
		.join("\n");
}

export const supportedColorFormats = [
	{ label: "hex", value: "hex" },
	{ label: "rgb", value: "srgb" },
	{ label: "hsl", value: "hsl" },
	{ label: "oklch", value: "oklch" },
] as const;

export const supportedThemes = [
	{ label: "Light", value: "light" },
	{ label: "Dark", value: "dark" },
	{ label: "Both", value: "both" },
] as const;

export const supportedDarkVariants = [
	{ label: "Class", value: "class" },
	{ label: "Data attribute", value: "data-attribute" },
] as const;

export const supportedIndentationType = [
	{ label: "Tabs", value: "tab" },
	{ label: "Spaces", value: "space" },
] as const;

export const supportedIndentationSize = [
	{ label: 2, value: 2 },
	{ label: 4, value: 4 },
] as const;
