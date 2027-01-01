import Color from "colorjs.io";
import { readCookie, writePreferenceCookie } from "#/lib/cookies";

const COOKIE = "blendcn-colors-v1";
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

export type Mode = "light" | "dark";
export type Palette = { accent: string; gray: string; background: string };
export type Preferences = Record<Mode, Palette> & {
	preserveBrandColor: boolean;
	mode: Mode;
};

export const defaults: Preferences = {
	light: { accent: "#1B115B", gray: "#8B8D98", background: "#FFFFFF" },
	dark: { accent: "#1B115B", gray: "#8B8D98", background: "#111111" },
	preserveBrandColor: false,
	mode: "light",
};

export function isColorLiteral(value: unknown): value is string {
	// These values are also used to generate server-rendered CSS.
	if (
		typeof value !== "string" ||
		value.length > 128 ||
		!/^[a-zA-Z0-9#.,%+() /-]+$/.test(value)
	)
		return false;

	try {
		const color = new Color(value);
		return color.coords.every(Number.isFinite) && Number.isFinite(color.alpha);
	} catch {
		return false;
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parsePalette(value: unknown, fallback: Palette): Palette {
	if (!isRecord(value)) return fallback;
	const { accent, gray, background } = value;
	return {
		accent: isColorLiteral(accent) ? accent : fallback.accent,
		gray: isColorLiteral(gray) ? gray : fallback.gray,
		background: isColorLiteral(background) ? background : fallback.background,
	};
}

export function parsePreferences(raw: string | undefined): Preferences | null {
	if (!raw || raw.length > 4096) return null;
	try {
		const data: unknown = JSON.parse(raw);
		if (!isRecord(data)) return null;
		return {
			light: parsePalette(data.light, defaults.light),
			dark: parsePalette(data.dark, defaults.dark),
			preserveBrandColor: data.preserveBrandColor === true,
			mode: data.mode === "dark" ? "dark" : "light",
		};
	} catch {
		return null;
	}
}

export function readPreferences() {
	return parsePreferences(readCookie(COOKIE));
}

export function savePreferences(preferences: Preferences) {
	return writePreferenceCookie(
		COOKIE,
		JSON.stringify(preferences),
		ONE_YEAR_SECONDS,
	);
}

// Only runs in the browser when there is no valid v1 cookie.
export function migrateSession(): Preferences {
	function read(key: string): unknown {
		try {
			return JSON.parse(sessionStorage.getItem(`colors/${key}`) ?? "null");
		} catch {
			return null;
		}
	}
	function palette(mode: Mode) {
		return parsePalette(
			{
				accent: read(`${mode}/accent`),
				gray: read(`${mode}/gray`),
				background: read(`${mode}/background`),
			},
			defaults[mode],
		);
	}
	return {
		light: palette("light"),
		dark: palette("dark"),
		preserveBrandColor: read("preserveBrandColor") === true,
		mode: defaults.mode,
	};
}
