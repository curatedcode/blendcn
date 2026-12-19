import path from "node:path";

const src = path.resolve(import.meta.dirname, "./src");

export default {
	test: {
		dir: "./tests/unit",
	},
	resolve: {
		alias: { "#": src },
	},
};
