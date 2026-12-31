import { cn } from "cn";
import { CheckIcon, ClipboardIcon } from "lucide-react";
import * as React from "react";
import { z } from "zod/v4";
import { useColorContext } from "#/components/color-context";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "#/components/ui/dialog";
import { FieldGroup } from "#/components/ui/field";
import { Toaster, toast } from "#/components/ui/toast";
import { useCopyToClipboard } from "#/hooks/use-copy-to-clipboard";
import { useAppForm } from "#/integrations/tanstack-form/form";
import {
	generateUserColorsCss,
	supportedColorFormats,
	supportedDarkVariants,
} from "#/lib/colors/generate-user-colors-css";

const formSchema = z.object({
	theme: z.enum(["light", "dark", "both"]),
	includeSupportsMediaQuery: z.boolean(),
	includeThemeInlineVariables: z.boolean(),
	indentation: z.discriminatedUnion("type", [
		z.object({ type: z.literal("tab") }),
		z.object({
			type: z.literal("space"),
			size: z.enum(["2", "4"]),
		}),
	]),
	darkModeVariant: z.enum(["class", "data-attribute"]),
	uppercaseHex: z.boolean(),
	colorFormat: z.enum(["hex", "srgb", "hsl", "oklch"]),
	includeScrollbarStyling: z.boolean(),
});

const defaultFormValues: z.infer<typeof formSchema> = {
	theme: "both",
	includeSupportsMediaQuery: false,
	includeThemeInlineVariables: true,
	indentation: { type: "tab" },
	darkModeVariant: "class",
	uppercaseHex: false,
	colorFormat: "oklch",
	includeScrollbarStyling: true,
};

export function ThemeExport() {
	const { paletteMappings } = useColorContext();
	const { copyToClipboard, isCopied } = useCopyToClipboard({ timeout: 1000 });

	const mediaQueryCheckboxRef = React.useRef<HTMLSpanElement | null>(null);

	const [toastIdsCreated, setToastIdsCreated] = React.useState<string[]>([]);

	const [isInitialOpen, setIsInitialOpen] = React.useState(true);

	const [cssOutput, setCssOutput] = React.useState(
		generateUserColorsCss({
			...defaultFormValues,
			indentation:
				defaultFormValues.indentation.type === "tab"
					? {
							type: "tab",
						}
					: { type: "space", size: 4 },
			paletteMappings,
		}),
	);

	const onSubmit = React.useCallback(
		(values: z.infer<typeof formSchema>) => {
			try {
				const cssOutput = generateUserColorsCss({
					...values,
					indentation:
						values.indentation.type === "tab"
							? { type: "tab" }
							: {
									type: "space",
									size: Number(values.indentation.size) as 2 | 4,
								},
					paletteMappings,
				});
				setCssOutput(cssOutput);
			} catch (error) {
				console.error("CSS generation failed:", error);
				const toastId = toast.add({
					type: "error",
					description: "Unable to generate CSS. Please try again.",
				});
				setToastIdsCreated((v) => {
					v.push(toastId);
					return v;
				});
			}

			setIsInitialOpen(false);
		},
		[paletteMappings, isInitialOpen],
	);

	const closeAllToasts = React.useCallback(() => {
		for (const id of toastIdsCreated) {
			toast.close(id);
		}
		setToastIdsCreated([]);
	}, [toastIdsCreated]);

	const form = useAppForm({
		defaultValues: defaultFormValues,
		validators: { onChange: formSchema },
		listeners: {
			onChange: ({ formApi }) => {
				onSubmit(formApi.state.values);
			},
		},
	});

	return (
		<Dialog
			onOpenChange={(open) => {
				if (open) {
					onSubmit(formSchema.parse(form.state.values));
				} else {
					setIsInitialOpen(true);
					closeAllToasts();
				}
			}}
		>
			<DialogTrigger
				render={({ className, ...props }) => (
					<Button
						{...props}
						variant={"outline"}
						className={cn(
							className,
							"h-9 w-44 rounded-md border-transparent bg-black text-white hover:bg-black/85 hover:text-white dark:border-transparent dark:bg-white dark:text-black hover:dark:bg-white/85 hover:dark:text-black",
						)}
					>
						Export Theme
					</Button>
				)}
			></DialogTrigger>
			<DialogContent className="max-h-[calc(100vh-0.5rem)] max-w-[calc(100vw-0.5rem)] px-3 py-6 sm:max-w-6xl md:max-h-[calc(100vh-2rem)] md:p-6 md:pt-6">
				<Toaster />
				<DialogHeader>
					<DialogTitle>Export Theme Palette</DialogTitle>
					<DialogDescription>
						Copy your generated theme variables in the format you prefer
					</DialogDescription>
				</DialogHeader>
				<div className="grid max-h-full w-full grid-cols-1 gap-3 overflow-y-scroll md:grid-cols-3">
					<form
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
						className="flex flex-col gap-6"
					>
						<FieldGroup className="flex flex-col gap-2">
							<h2 className="text-base font-medium">Theme Behavior</h2>
							<div className="ml-0.75 flex flex-col gap-4 border-l py-1 pl-2">
								<form.AppField
									name="theme"
									children={(field) => (
										<field.RadioGroupField
											label="Theme Scope"
											items={[
												{ value: "light", label: "Light" },
												{ value: "dark", label: "Dark" },
												{ value: "both", label: "Both" },
											]}
										/>
									)}
								/>
								<form.AppField
									name="darkModeVariant"
									children={(field) => (
										<field.RadioGroupField
											label="Dark Mode Strategy"
											items={supportedDarkVariants.map((v) => v)}
										/>
									)}
								/>
								<div className="flex flex-col gap-2">
									<h3 className="">Optional Styling</h3>
									<form.AppField
										name="includeSupportsMediaQuery"
										listeners={{
											onChange: ({ fieldApi, value: checked }) => {
												if (!checked) return;
												if (
													fieldApi.form.state.values.colorFormat === "oklch"
												) {
													fieldApi.form.setFieldValue("colorFormat", "hex");
													const toastId = toast.add({
														type: "info",
														description:
															"Color Format reset to HEX. 'Include Supports Media Query' already handles OKLCH compatibility",
													});
													setToastIdsCreated((v) => {
														v.push(toastId);
														return v;
													});
												}
											},
										}}
										children={(field) => (
											<field.CheckboxField
												ref={mediaQueryCheckboxRef}
												label="Include Supports Media Query"
											/>
										)}
									/>
									<form.AppField
										name="includeThemeInlineVariables"
										children={(field) => (
											<field.CheckboxField label="Include Inline Theme Variables" />
										)}
									/>
									<form.AppField
										name="includeScrollbarStyling"
										children={(field) => (
											<field.CheckboxField label="Include Scrollbar Styling" />
										)}
									/>
								</div>
							</div>
						</FieldGroup>
						<FieldGroup className="flex flex-col gap-2">
							<h2 className="text-base font-medium">Color Output</h2>
							<div className="ml-0.75 flex flex-col gap-4 border-l py-1 pl-2">
								<form.AppField
									name="colorFormat"
									listeners={{
										onChange: ({ fieldApi, value }) => {
											if (value !== "oklch") return;
											if (
												fieldApi.form.state.values.includeSupportsMediaQuery
											) {
												fieldApi.form.setFieldValue(
													"includeSupportsMediaQuery",
													false,
												);
												const toastId = toast.add({
													type: "info",
													description:
														"'Include Supports Media Query' disabled. Color Format already applies OKLCH colors directly",
												});
												setToastIdsCreated((v) => {
													v.push(toastId);
													return v;
												});
											}
										},
									}}
									children={(field) => (
										<field.RadioGroupField
											label="Color Format"
											items={supportedColorFormats.map((v) => v)}
										/>
									)}
								/>
								<div className="flex flex-col gap-2">
									<h3 className="">Optional Styling</h3>
									<form.AppField
										name="uppercaseHex"
										children={(field) => (
											<field.CheckboxField label="Uppercase Hex" />
										)}
									/>
								</div>
							</div>
						</FieldGroup>
						<FieldGroup className="flex flex-col gap-2">
							<h2 className="text-base font-medium">Formatting</h2>
							<div className="ml-0.75 flex flex-col gap-4 border-l py-1 pl-2">
								<form.AppField
									name="indentation.type"
									children={(field) => (
										<field.RadioGroupField
											label="Indentation Type"
											items={[
												{ value: "tab", label: "Tab" },
												{ value: "space", label: "Space" },
											]}
										/>
									)}
								/>
								<form.AppField
									name="indentation.size"
									children={(field) => (
										<field.RadioGroupField
											label="Indentation Size"
											items={[
												{ value: "2", label: "2" },
												{ value: "4", label: "4" },
											]}
										/>
									)}
								/>
							</div>
						</FieldGroup>
					</form>
					{cssOutput && (
						<div className="relative col-span-2 size-full max-h-[calc(100vh-20rem)] min-w-0 font-mono text-white md:max-h-[calc(100vh-8rem)] md:max-w-[calc(100%-1.5rem)] md:pt-2 dark:text-black">
							<Button
								onClick={() => copyToClipboard(cssOutput)}
								size="sm"
								className="absolute top-2.5 right-2.5 h-6 w-fit rounded bg-zinc-200 px-2 py-1 text-xs text-black hover:bg-zinc-300 dark:bg-black dark:text-white dark:hover:bg-zinc-800"
							>
								{isCopied ? (
									<>
										<CheckIcon className="size-3" />
										<span>Copied</span>
									</>
								) : (
									<>
										<ClipboardIcon className="size-3" />
										<span>Copy</span>
									</>
								)}
							</Button>
							<div className="size-full max-h-[calc(100vh-20rem)] overflow-y-auto overscroll-x-contain rounded-sm bg-black md:max-h-[calc(100vh-8rem)] dark:bg-zinc-200">
								<pre className="p-4">
									<code className="block whitespace-pre">{cssOutput}</code>
								</pre>
							</div>
						</div>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
}
