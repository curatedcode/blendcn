import { useColorContext } from "#/components/color-context";
import { CustomSwatch } from "#/components/custom-swatch";

export function ColorSwatch() {
	const { result } = useColorContext();

	return (
		<div className="grid w-full grid-cols-2 rounded-md border border-border md:grid-cols-12 dark:border-input">
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"1"}
					cssVariable={"var(--primary-1)"}
					solidColor={result.accentScale[0]}
					alphaColor={result.accentScaleAlpha[0]}
					className="md:rounded-tl-md"
				/>
				<CustomSwatch
					scale={"gray"}
					step={"1"}
					cssVariable={"var(--gray-1)"}
					solidColor={result.grayScale[0]}
					alphaColor={result.grayScaleAlpha[0]}
					className="md:rounded-bl-md"
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					1
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"2"}
					cssVariable={"var(--primary-2)"}
					solidColor={result.accentScale[1]}
					alphaColor={result.accentScaleAlpha[1]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"2"}
					cssVariable={"var(--gray-2)"}
					solidColor={result.grayScale[1]}
					alphaColor={result.grayScaleAlpha[1]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					2
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"3"}
					cssVariable={"var(--primary-3)"}
					solidColor={result.accentScale[2]}
					alphaColor={result.accentScaleAlpha[2]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"3"}
					cssVariable={"var(--gray-3)"}
					solidColor={result.grayScale[2]}
					alphaColor={result.grayScaleAlpha[2]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					3
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"4"}
					cssVariable={"var(--primary-4)"}
					solidColor={result.accentScale[3]}
					alphaColor={result.accentScaleAlpha[3]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"4"}
					cssVariable={"var(--gray-4)"}
					solidColor={result.grayScale[3]}
					alphaColor={result.grayScaleAlpha[3]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					4
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"5"}
					cssVariable={"var(--primary-5)"}
					solidColor={result.accentScale[4]}
					alphaColor={result.accentScaleAlpha[4]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"5"}
					cssVariable={"var(--gray-5)"}
					solidColor={result.grayScale[4]}
					alphaColor={result.grayScaleAlpha[4]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					5
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"6"}
					cssVariable={"var(--primary-6)"}
					solidColor={result.accentScale[5]}
					alphaColor={result.accentScaleAlpha[5]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"6"}
					cssVariable={"var(--gray-6)"}
					solidColor={result.grayScale[5]}
					alphaColor={result.grayScaleAlpha[5]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					6
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"7"}
					cssVariable={"var(--primary-7)"}
					solidColor={result.accentScale[6]}
					alphaColor={result.accentScaleAlpha[6]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"7"}
					cssVariable={"var(--gray-7)"}
					solidColor={result.grayScale[6]}
					alphaColor={result.grayScaleAlpha[6]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					7
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"8"}
					cssVariable={"var(--primary-8)"}
					solidColor={result.accentScale[7]}
					alphaColor={result.accentScaleAlpha[7]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"8"}
					cssVariable={"var(--gray-8)"}
					solidColor={result.grayScale[7]}
					alphaColor={result.grayScaleAlpha[7]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					8
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"9"}
					cssVariable={"var(--primary-9)"}
					solidColor={result.accentScale[8]}
					alphaColor={result.accentScaleAlpha[8]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"9"}
					cssVariable={"var(--gray-9)"}
					solidColor={result.grayScale[8]}
					alphaColor={result.grayScaleAlpha[8]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					9
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"10"}
					cssVariable={"var(--primary-10)"}
					solidColor={result.accentScale[9]}
					alphaColor={result.accentScaleAlpha[9]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"10"}
					cssVariable={"var(--gray-10)"}
					solidColor={result.grayScale[9]}
					alphaColor={result.grayScaleAlpha[9]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					10
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"11"}
					cssVariable={"var(--primary-11)"}
					solidColor={result.accentScale[10]}
					alphaColor={result.accentScaleAlpha[10]}
				/>
				<CustomSwatch
					scale={"gray"}
					step={"11"}
					cssVariable={"var(--gray-11)"}
					solidColor={result.grayScale[10]}
					alphaColor={result.grayScaleAlpha[10]}
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					11
				</span>
			</div>
			<div className="relative contents md:flex md:flex-col">
				<CustomSwatch
					scale={"primary"}
					step={"12"}
					cssVariable={"var(--primary-12)"}
					solidColor={result.accentScale[11]}
					alphaColor={result.accentScaleAlpha[11]}
					className="md:rounded-tr-md"
				/>
				<CustomSwatch
					scale={"gray"}
					step={"12"}
					cssVariable={"var(--gray-12)"}
					solidColor={result.grayScale[11]}
					alphaColor={result.grayScaleAlpha[11]}
					className="md:rounded-br-md"
				/>
				<span className="absolute -bottom-6.5 left-1/2 hidden -translate-x-1/2 cursor-default text-xs text-foreground/50 select-none md:block">
					12
				</span>
			</div>
		</div>
	);
}
