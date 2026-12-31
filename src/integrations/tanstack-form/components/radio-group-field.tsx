import { useSelector } from "@tanstack/react-form";
import { cn } from "cn";
import { type ComponentProps, useId } from "react";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "#/components/ui/field";
import { Label } from "#/components/ui/label";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { useFieldContext } from "#/integrations/tanstack-form/context";

type RadioGroupFieldProps = {
	items: { value: string; label: string }[];
} & Omit<
	ComponentProps<typeof RadioGroup>,
	"name" | "value" | "defaultValue"
> & {
		label: string;
		description?: string;
	};

export function RadioGroupField({
	label,
	description,
	id: providedId,
	className,
	items,
	...props
}: RadioGroupFieldProps) {
	const field = useFieldContext<string>();
	const generatedId = useId();
	const id = providedId ?? generatedId;

	const meta = useSelector(field.store, (state) => state.meta);
	const isInvalid = meta.isTouched && !meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={id} className="font-normal">
				{label}
			</FieldLabel>

			<RadioGroup
				{...props}
				id={id}
				name={field.name}
				value={field.state.value}
				onBlur={(e) => {
					if (props.onBlur) {
						props.onBlur(e);
					}
					field.handleBlur();
				}}
				onValueChange={(v) => field.handleChange(v)}
				aria-invalid={isInvalid}
				aria-describedby={
					[
						description ? `${id}-description` : null,
						isInvalid ? `${id}-error` : null,
					]
						.filter(Boolean)
						.join(" ") || undefined
				}
				className={cn("flex flex-col", className)}
			>
				{items.map((item) => (
					<div key={item.value} className="flex items-center gap-2">
						<RadioGroupItem
							id={`${id}-item-${item.value}`}
							value={item.value}
						/>
						<Label htmlFor={`${id}-item-${item.value}`}>{item.label}</Label>
					</div>
				))}
			</RadioGroup>
			{description && (
				<FieldDescription id={`${id}-description`}>
					{description}
				</FieldDescription>
			)}

			{isInvalid && (
				<FieldError
					id={`${id}-error`}
					errors={meta.errors.map((error) =>
						typeof error === "string" ? { message: error } : error,
					)}
				/>
			)}
		</Field>
	);
}
