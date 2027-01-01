import * as React from "react";
import type { generatePaletteMappings } from "#/lib/colors/generate-palette-mappings";

type Mappings = ReturnType<typeof generatePaletteMappings>;
type Tokens = Mappings["light"];
type Overrides = { light: Partial<Tokens>; dark: Partial<Tokens> };

function differences(next: Tokens, defaults: Tokens): Partial<Tokens> {
	const changes: Partial<Tokens> = {};
	for (const key of Object.keys(defaults) as (keyof Tokens)[]) {
		if (next[key] !== defaults[key]) changes[key] = next[key];
	}
	return changes;
}

// Optional tokens such as primary-text may disappear when Preserve accent changes.
function applyOverrides(defaults: Tokens, overrides: Partial<Tokens>): Tokens {
	const tokens = { ...defaults };
	for (const key of Object.keys(overrides) as (keyof Tokens)[]) {
		const value = overrides[key];
		if (Object.hasOwn(defaults, key) && value !== undefined)
			tokens[key] = value;
	}
	return tokens;
}

function merge(defaults: Mappings, overrides: Overrides): Mappings {
	return {
		light: applyOverrides(defaults.light, overrides.light),
		dark: applyOverrides(defaults.dark, overrides.dark),
	};
}

// Keep only edits in state so new scales and new mappings render together.
export function usePaletteMappings(defaults: Mappings) {
	const [overrides, setOverrides] = React.useState<Overrides>({
		light: {},
		dark: {},
	});
	const paletteMappings = React.useMemo(
		() => merge(defaults, overrides),
		[defaults, overrides],
	);

	const setPaletteMappings = React.useCallback(
		(action: React.SetStateAction<Mappings>) => {
			setOverrides((previous) => {
				const next =
					typeof action === "function"
						? action(merge(defaults, previous))
						: action;
				return {
					light: differences(next.light, defaults.light),
					dark: differences(next.dark, defaults.dark),
				};
			});
		},
		[defaults],
	);

	return { paletteMappings, setPaletteMappings };
}
