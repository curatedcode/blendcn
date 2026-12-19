/// <reference types="node" />
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test } from "vitest";
import { generateTheme } from "#/lib/colors/generate-theme";

// Run in a disposable browser profile. CHROME_BIN can point to Chrome or Chromium.
test.each([false, true])(
	"Chromium resolves exported variables and component states (brand %s)",
	(preserveBrandColor) => {
		const browser =
			process.env.CHROME_BIN ??
			[
				"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
				"C:/Program Files/Google/Chrome/Application/chrome.exe",
				"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
				"/usr/bin/chromium",
				"/usr/bin/google-chrome",
			].find((path) => existsSync(path));
		if (!browser) throw new Error("Set CHROME_BIN to a Chromium executable");
		const folder = mkdtempSync(join(tmpdir(), "blendcn-css-"));
		try {
			const seed = { accent: "#ffcc00", gray: "#8b8d98" };
			const theme = generateTheme(
				{
					light: { ...seed, background: "#fff" },
					dark: { ...seed, background: "#111" },
				},
				{ preserveBrandColor },
			);
			const page = join(folder, "index.html");
			writeFileSync(
				page,
				`<!doctype html><style>
 ${theme.css.replaceAll("]:hover", "].hover")}
 section {background:var(--background); color:var(--foreground)}
 button {background:var(--primary);color:var(--primary-foreground)}
 button.hover {background:color-mix(in oklab,var(--primary) 90%,transparent)}
 button.focus {outline:3px solid color-mix(in oklab,var(--ring) 50%,transparent)}
 input {border:1px solid var(--input)}
 a {color:var(--primary)}
 </style>
 <section><button class="focus">Save</button><button class="hover hover:bg-primary/90">Save</button><input><a class="text-primary">Link</a></section>
 <section class="dark"><button class="focus">Save</button><button class="hover hover:bg-primary/90">Save</button><input><a class="text-primary">Link</a></section>
 <script>
 const ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
 function luminance(base,fill){
 ctx.fillStyle=base;ctx.fillRect(0,0,1,1);
 ctx.fillStyle=fill;ctx.fillRect(0,0,1,1);
 const values=ctx.getImageData(0,0,1,1).data;
 return [0.2126,0.7152,0.0722].reduce((sum,weight,i)=>{
 const x=values[i]/255;
 return sum+weight*(x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
 },0);
 }
 const observations=[];
 for(const section of document.querySelectorAll("section")){
 const surface=getComputedStyle(section).backgroundColor;
 const button=section.querySelector("button");

 const normal=getComputedStyle(button);
 const hover=getComputedStyle(section.querySelector(".hover"));
 function contrast(a,b){
 const x=luminance(surface,a),y=luminance(surface,b);
 return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
 }
 const tokens=Object.keys(${JSON.stringify(theme.srgb.tokens.light)});
 const valid=tokens.filter(key=>CSS.supports("color",getComputedStyle(section).getPropertyValue("--"+key))).length;
 observations.push({valid,outline:normal.outlineColor,surface,button:contrast(normal.color,normal.backgroundColor),
 hover:contrast(hover.color,hover.backgroundColor),link:contrast(getComputedStyle(section.querySelector("a")).color,surface),
 focus:contrast(normal.outlineColor,surface),input:contrast(getComputedStyle(section.querySelector("input")).borderTopColor,surface)});
 }
 document.body.textContent=JSON.stringify(observations);
 </script>`,
			);
			const run = spawnSync(
				browser,
				[
					"--headless",
					"--disable-gpu",
					"--no-first-run",
					"--disable-background-networking",
					`--user-data-dir=${join(folder, "profile")}`,
					"--dump-dom",
					pathToFileURL(page).href,
				],
				{ encoding: "utf8", timeout: 25000, windowsHide: true },
			);
			if (run.error) throw run.error;
			expect(run.status, run.stderr).toBe(0);
			const body = run.stdout.match(/<body>(\[.*?\])<\/body>/s);
			if (!body) throw new Error(run.stdout.slice(-500));
			const rows = JSON.parse(body[1]) as Array<{
				valid: number;
				surface: string;
				button: number;
				hover: number;
				link: number;
				input: number;
				focus: number;
			}>;
			console.log(rows);
			expect(rows).toHaveLength(2);
			expect(rows[0].surface).not.toBe(rows[1].surface);
			for (const row of rows) {
				expect(row.valid).toBe(preserveBrandColor ? 36 : 34);
				for (const key of ["button", "hover", "link"] as const)
					expect.soft(row[key], key).toBeGreaterThanOrEqual(4.5);
				for (const key of ["input", "focus"] as const)
					expect.soft(row[key], key).toBeGreaterThanOrEqual(3);
			}
		} finally {
			rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
		}
	},
	35000,
);
