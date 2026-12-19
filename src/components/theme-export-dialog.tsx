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
import { toast } from "#/components/ui/toast";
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

export function ThemeExportDialog() {
	const { paletteMappings } = useColorContext();
	const { copyToClipboard, isCopied } = useCopyToClipboard({ timeout: 1000 });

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
				toast.add({
					type: "error",
					description: "Unable to generate CSS. Please try again.",
				});
			}

			if (values.colorFormat === "oklch" && values.includeSupportsMediaQuery) {
				toast.add({
					type: "info",
					description:
						"Omitting @supports media query because color format is already oklch.",
				});
			}
		},
		[paletteMappings],
	);

	const form = useAppForm({
		defaultValues: defaultFormValues,
		validators: { onBlur: formSchema },
		onSubmit: ({ value }) => onSubmit(value),
	});

	return (
		<Dialog
			onOpenChange={(open) => {
				if (open) onSubmit(formSchema.parse(form.state.values));
			}}
		>
			<div className="rounded-md bg-muted">
				<DialogTrigger
					render={({ className, ...props }) => (
						<Button
							{...props}
							variant={"outline"}
							className={cn(
								className,
								"w-48 bg-background hover:bg-[color-mix(in_oklab,var(--color-background)_96%,#000)] dark:border-input/80 dark:bg-input/30 hover:dark:bg-input/50",
							)}
						>
							Export Theme
						</Button>
					)}
				></DialogTrigger>
			</div>
			<DialogContent className="max-h-[calc(100%-0.5rem)] max-w-[calc(100%-0.5rem)] overflow-y-auto px-3 py-6 sm:max-w-5xl md:max-h-[calc(100%-2rem)] md:p-6 md:pt-6">
				<DialogHeader>
					<DialogTitle>Export Theme Palette</DialogTitle>
					<DialogDescription>
						Copy your generated theme variables in the format you prefer
					</DialogDescription>
				</DialogHeader>
				<div className="grid w-full grid-cols-1 gap-3 md:grid-cols-3 md:items-center">
					<form
						onSubmit={(e) => {
							e.preventDefault();
							form.handleSubmit();
						}}
						className="flex flex-col gap-6"
					>
						<FieldGroup className="flex flex-col gap-3">
							<div className="flex flex-col gap-3">
								<h2 className="text-base font-medium">Theme Behavior</h2>
								<div className="ml-0.75 flex flex-col gap-3 border-l py-1 pl-2">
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
											<field.SelectField
												label="Dark Mode Strategy"
												items={supportedDarkVariants.map((v) => v)}
												className="w-35"
											/>
										)}
									/>
									<form.AppField
										name="includeSupportsMediaQuery"
										children={(field) => (
											<field.CheckboxField label="Include Supports Media Query" />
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
						<FieldGroup className="flex flex-col gap-3">
							<h2 className="text-base font-medium">Color Output</h2>
							<div className="ml-0.75 flex flex-col gap-3 border-l py-1 pl-2">
								<form.AppField
									name="colorFormat"
									children={(field) => (
										<field.SelectField
											label="colorFormat"
											items={supportedColorFormats.map((v) => v)}
											className="w-35"
										/>
									)}
								/>
								<form.AppField
									name="uppercaseHex"
									children={(field) => (
										<field.CheckboxField label="Uppercase Hex" />
									)}
								/>
							</div>
						</FieldGroup>
						<FieldGroup className="flex flex-col gap-3">
							<h2 className="text-base font-medium">Formatting</h2>
							<div className="ml-0.75 flex flex-col gap-3 border-l py-1 pl-2">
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
						<div className="relative col-span-2 size-full max-h-[calc(100vh-20rem)] min-w-0 font-mono text-white md:max-w-[calc(100%-1.5rem)] dark:text-black">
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
							<div className="size-full max-h-[calc(100vh-20rem)] overflow-auto overscroll-x-contain rounded-sm bg-black dark:bg-zinc-200">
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
