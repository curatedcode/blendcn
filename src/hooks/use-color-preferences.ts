import * as React from "react";
import { useTheme } from "#/components/theme-provider";
import {
	defaults,
	isColorLiteral,
	type Mode,
	migrateSession,
	type Palette,
	type Preferences,
	readPreferences,
	savePreferences,
} from "#/lib/colors/color-preferences";

function useColorSetter(
	set: React.Dispatch<React.SetStateAction<Preferences>>,
	mode: Mode,
	field: keyof Palette,
) {
	return React.useCallback(
		(action: React.SetStateAction<string>) => {
			set((previous) => {
				const palette = previous[mode];
				const current = palette[field];
				const next = typeof action === "function" ? action(current) : action;
				if (next === current || !isColorLiteral(next)) return previous;
				return { ...previous, [mode]: { ...palette, [field]: next } };
			});
		},
		[set, mode, field],
	);
}

function resolveMode(theme: string | undefined | null): Mode {
	if (theme === "light" || theme === "dark") return theme;
	return window.matchMedia?.("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}

export function useColorPreferences() {
	const { resolvedTheme } = useTheme();
	const [saved] = React.useState(readPreferences);
	const [preferences, setPreferences] = React.useState(saved ?? defaults);
	const [ready, setReady] = React.useState(false);
	const lastSaved = React.useRef(saved);

	React.useLayoutEffect(() => {
		if (!saved) setPreferences(migrateSession());
		setReady(true);
	}, [saved]);

	// Keep hydration deterministic before consulting the browser's theme.
	const mode = ready ? resolveMode(resolvedTheme) : preferences.mode;
	React.useLayoutEffect(() => {
		if (!ready) return;
		const last = lastSaved.current;
		if (
			last?.mode === mode &&
			last.light === preferences.light &&
			last.dark === preferences.dark &&
			last.preserveBrandColor === preferences.preserveBrandColor
		)
			return;

		const next = { ...preferences, mode };
		if (savePreferences(next)) lastSaved.current = next;
	}, [ready, preferences, mode]);

	const setPreserveBrandColor = React.useCallback(
		(action: React.SetStateAction<boolean>) => {
			setPreferences((previous) => {
				const current = previous.preserveBrandColor;
				const next = typeof action === "function" ? action(current) : action;
				return next === current
					? previous
					: { ...previous, preserveBrandColor: next };
			});
		},
		[],
	);

	return {
		mode,
		light: preferences.light,
		dark: preferences.dark,
		preserveBrandColor: preferences.preserveBrandColor,
		setPreserveBrandColor,
		setAccentValue: useColorSetter(setPreferences, mode, "accent"),
		setGrayValue: useColorSetter(setPreferences, mode, "gray"),
		setBgValue: useColorSetter(setPreferences, mode, "background"),
	};
}
