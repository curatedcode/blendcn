import Color from "colorjs.io";
import { composite, lch } from "#/lib/colors/gamut-mapping";
import { contrast, white } from "#/lib/colors/resolve-contrast";
import type { OutputColors } from "#/lib/colors/generate-palette-mappings";
import type { Gamut } from "#/lib/colors/types";

export interface Check {
	role: string;
	ratio: number;
	minimum: number;
	pass: boolean;
	apca: number;
}

export function validateTheme(
	tokens: OutputColors & Record<string, string>,
	gamut: Gamut = "srgb",
	appearance?: "light" | "dark",
) {
	const checks: Check[] = [];
	const outOfGamut: string[] = [];
	const values: Record<string, Color> = {};
	for (const [name, value] of Object.entries(tokens)) {
		const color = new Color(value);
		if (
			!color.to("xyz-d65").coords.every(Number.isFinite) ||
			!Number.isFinite(color.alpha)
		)
			throw new Error(`Invalid token ${name}`);
		if (!color.inGamut(gamut, { epsilon: 1e-5 })) outOfGamut.push(name);
		values[name] = color;
	}
	const v = values;
	function check(role: string, ink: Color, base: Color, minimum = 4.5) {
		const ratio = contrast(ink, base);
		checks.push({
			role,
			ratio,
			minimum,
			pass: ratio >= minimum,
			apca: base.contrastAPCA(ink),
		});
	}
	const enhanced = Boolean(v["primary-active"]);
	check("foreground", v.foreground, v.background);
	for (const name of [
		"card",
		"popover",
		"primary",
		"secondary",
		"muted",
		"accent",
		"sidebar",
		"sidebar-primary",
		"sidebar-accent",
	]) {
		check(name, v[`${name}-foreground`], v[name]);
	}
	check(
		"sidebar focus",
		composite(v["sidebar-ring"], v.sidebar, gamut, enhanced ? 1 : 0.5),
		v.sidebar,
		3,
	);
	for (const name of ["background", "card", "popover"]) {
		const base = v[name];
		check(`link on ${name}`, v["primary-text"] ?? v.primary, base);
		check(`muted text on ${name}`, v["muted-foreground"], base);
		check(`input on ${name}`, v.input, base, 3);
		check(
			`focus on ${name}`,
			composite(v.ring, base, gamut, enhanced ? 1 : 0.5),
			base,
			3,
		);
		check(
			`primary hover on ${name}`,
			v["primary-foreground"],
			v["primary-hover"] ?? composite(v.primary, base, gamut, 0.9),
		);
		check(
			`secondary hover on ${name}`,
			v["secondary-foreground"],
			composite(v.secondary, base, gamut, 0.8),
		);
		check(
			`destructive text on ${name}`,
			v["destructive-text"] ?? v.destructive,
			base,
		);
		for (let i = 1; i <= 5; i++)
			check(`chart ${i} on ${name}`, v[`chart-${i}`], base, 3);
	}
	if (enhanced) {
		check("primary active", v["primary-foreground"], v["primary-active"]);
		check("destructive", v["destructive-foreground"], v.destructive);
	} else {
		const dark = appearance
			? appearance === "dark"
			: lch(v.background)[0] < 0.5;
		if (dark)
			check(
				"destructive dark opacity",
				white,
				composite(v.destructive, v.background, gamut, 0.6),
			);
		else check("destructive", white, v.destructive);
		check(
			"destructive hover",
			white,
			composite(v.destructive, v.background, gamut, 0.9),
		);
	}
	return {
		checks,
		failures: checks.filter((check) => !check.pass),
		outOfGamut,
	};
}
