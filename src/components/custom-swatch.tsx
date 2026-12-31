import { cn } from "cn";
import { InfoIcon, XIcon } from "lucide-react";
import * as React from "react";

import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "#/components/ui/hover-card";
import { Separator } from "#/components/ui/separator";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { useCopyToClipboard } from "#/hooks/use-copy-to-clipboard";
import { formatOklch } from "#/lib/colors/serialize-colors";

const brightColors = ["amber", "yellow", "lime", "mint", "sky"];

type CustomSwatchProps = {
	scale: string;
	step: string;
	cssVariable: string;
	solidColor: string;
	alphaColor: string;
	className?: string;
};

export const CustomSwatch = ({
	scale,
	step,
	cssVariable,
	solidColor,
	alphaColor,
	className,
}: CustomSwatchProps) => {
	const contentRef = React.useRef<HTMLDivElement | null>(null);
	const casedScale = `${scale.charAt(0).toUpperCase() + scale.slice(1)}`;
	const casedColor = `${casedScale} ${step}`;
	const isGray = ["gray", "mauve", "slate", "sage", "olive", "sand"].includes(
		scale,
	);

	return (
		<div
			className={cn(
				"flex min-h-16 w-full border border-transparent transition-colors hover:border-black/30 md:min-h-28 hover:dark:border-white/30",
				className,
			)}
			style={{
				background: cssVariable,
			}}
		>
			<Dialog>
				<DialogTrigger className="size-full bg-transparent">
					<div className="sr-only">
						{scale} {step}
					</div>
				</DialogTrigger>
				<DialogContent
					ref={contentRef}
					showCloseButton={false}
					// onOpenAutoFocus={(event) => {
					// 	event.preventDefault();
					// 	contentRef.current?.focus();
					// }}
					className="overflow-y-auto px-3 pt-7.5 sm:max-w-fit sm:px-6 sm:pt-6"
				>
					<DialogHeader>
						<DialogTitle>{casedColor}</DialogTitle>
					</DialogHeader>
					<div className="relative text-sm">
						<div
							className="mb-4 h-60 w-full border"
							style={{ backgroundColor: cssVariable }}
						/>
						<div className="flex flex-col gap-1.5">
							<div className="flex flex-col gap-1.5 sm:flex-row">
								<span className="w-32 font-medium">Usage</span>
								<div className="mb-1 xs:mb-0">
									<span>
										{["1", "2"].includes(step) && "Backgrounds"}
										{["3", "4", "5"].includes(step) && "Interactive components"}
										{["6", "7"].includes(step) && "Borders and separators"}
										{["8"].includes(step) &&
											isGray &&
											"Borders, focus rings, disabled text"}
										{["8"].includes(step) && !isGray && "Borders, focus rings"}
										{["9", "10"].includes(step) &&
											isGray &&
											"Solid backgrounds, disabled text"}
										{["9", "10"].includes(step) &&
											!isGray &&
											"Solid backgrounds, buttons"}
										{["11"].includes(step) && "Secondary text, links"}
										{["12"].includes(step) && "High-contrast text"}
									</span>
								</div>
							</div>
							<div className="flex flex-col gap-1.5 sm:flex-row">
								<span className="w-32 font-medium">Pairs with</span>
								<span>
									{" "}
									{["1", "2"].includes(step) && "Steps 11, 12 text"}
									{["3"].includes(step) && "Steps 11 labels, Step 12 text"}
									{["4"].includes(step) && "Steps 11, 12 labels"}
									{["5"].includes(step) && "Step 12 labels"}
									{["6", "7", "8"].includes(step) && "Steps 1-5 backgrounds"}
									{["9", "10"].includes(step) &&
										(brightColors.includes(scale) ? "Dark text" : "White text")}
									{["11", "12"].includes(step) && "Background colors"}
								</span>
							</div>
							<Separator className="my-2" />
							<div className="flex flex-col gap-0.5 md:flex-row md:items-center">
								<span className="w-29.5 font-medium">Solid color</span>
								<CopyButton>{formatOklch(solidColor)}</CopyButton>
							</div>
							<div className="flex flex-col gap-0.5 md:flex-row md:items-center">
								<div className="flex w-29.5 items-center gap-1.5">
									<span className="font-medium">Alpha color</span>
									<HoverCard>
										<HoverCardTrigger delay={150}>
											<InfoIcon className="size-3.5" />
											<span className="sr-only">Learn more</span>
										</HoverCardTrigger>
										<HoverCardContent
											side="top"
											className="flex w-95 flex-col gap-3"
										>
											<p className="mb-1">
												Alpha color is a translucent color that achieves the
												same look against a neutral background. Alpha colors are
												used for elements that need to retain contrast when
												overlayed over different backgrounds.
											</p>
											<p>
												The alphas are designed against white background in
												light mode and Gray 1 in dark mode.
											</p>
										</HoverCardContent>
									</HoverCard>
								</div>
								<CopyButton className="-mt-1 md:mt-0">
									{formatOklch(alphaColor)}
								</CopyButton>
							</div>
						</div>
					</div>
					<DialogClose className="absolute top-4 right-4 opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
						<XIcon className="size-5" />
						<span className="sr-only">Close</span>
					</DialogClose>
				</DialogContent>
			</Dialog>
		</div>
	);
};

const CopyButton = ({
	onClick,
	className,
	...props
}: React.ComponentPropsWithoutRef<typeof Button>) => {
	const ref = React.useRef<HTMLButtonElement>(null);
	const { copyToClipboard } = useCopyToClipboard();
	const [open, setOpen] = React.useState(false);
	const [text, setText] = React.useState("Copy");

	function trigger() {
		setText("Copied");
		setTimeout(() => {
			setOpen(false);
			setText("Copy");
		}, 1000);
	}

	return (
		<Tooltip onOpenChange={setOpen} open={open}>
			<TooltipTrigger
				ref={ref}
				className={cn(
					"w-fit px-1.5 text-blue-900 select-auto sm:px-3",
					className,
				)}
				onClick={(event) => {
					onClick?.(event);
					const originalDefaultPrevented = event.defaultPrevented;

					event.preventDefault();
					const text = ref.current?.textContent;
					if (text) {
						trigger();

						if (!originalDefaultPrevented) {
							copyToClipboard(text);
						}
					}
				}}
				render={(innerProps) => (
					<Button variant="ghost" size={"sm"} {...props} {...innerProps} />
				)}
			/>
			<TooltipContent>{text}</TooltipContent>
		</Tooltip>
	);
};
