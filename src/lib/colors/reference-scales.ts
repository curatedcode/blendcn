import Color from "colorjs.io";
import {
	radixScaleNames,
	radixGrayScaleNames,
	radixScaleColors,
	twelve,
	type Appearance,
} from "#/lib/colors/types";

function load(mode: Appearance) {
	return radixScaleNames.map((name) => {
		const key = mode === "light" ? name : (`${name}Dark` as const);
		const values = Object.values(radixScaleColors[key]);
		if (values.length !== 12) throw new Error(`Incomplete scale ${key}`);
		const scale = twelve((i) => new Color(values[i]).to("oklab"));
		const neutral = radixGrayScaleNames.some((gray) => gray === name);
		return { name, neutral, scale };
	});
}

const references = { light: load("light"), dark: load("dark") };

export function referenceScales(mode: Appearance, gray = false) {
	return gray
		? references[mode].filter((row) => row.neutral)
		: references[mode];
}
