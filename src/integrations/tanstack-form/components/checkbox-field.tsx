import { useSelector } from "@tanstack/react-form";
import { type ComponentProps, useId } from "react";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "#/components/ui/field";
import { useFieldContext } from "#/integrations/tanstack-form/context";

type CheckboxFieldProps = Omit<
	ComponentProps<typeof Checkbox>,
	"name" | "value" | "defaultValue" | "onChange" | "onBlur"
> & {
	label: string;
	description?: string;
};

export function CheckboxField({
	label,
	description,
	id: providedId,
	...props
}: CheckboxFieldProps) {
	const field = useFieldContext<boolean>();
	const generatedId = useId();
	const id = providedId ?? generatedId;

	const meta = useSelector(field.store, (state) => state.meta);
	const isInvalid = meta.isTouched && !meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>

			<Checkbox
				{...props}
				id={id}
				name={field.name}
				checked={field.state.value}
				onBlur={field.handleBlur}
				onCheckedChange={(e) => field.handleChange(e)}
				aria-invalid={isInvalid}
				aria-describedby={
					[
						description ? `${id}-description` : null,
						isInvalid ? `${id}-error` : null,
					]
						.filter(Boolean)
						.join(" ") || undefined
				}
			/>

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
