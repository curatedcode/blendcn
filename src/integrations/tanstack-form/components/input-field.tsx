import { useSelector } from "@tanstack/react-form";
import { type ComponentProps, useId } from "react";

import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { useFieldContext } from "#/integrations/tanstack-form/context";

type InputFieldProps = Omit<
	ComponentProps<typeof Input>,
	"name" | "value" | "defaultValue"
> & {
	label: string;
	description?: string;
};

export function InputField({
	label,
	description,
	id: providedId,
	...props
}: InputFieldProps) {
	const field = useFieldContext<string>();
	const generatedId = useId();
	const id = providedId ?? generatedId;

	const meta = useSelector(field.store, (state) => state.meta);
	const isInvalid = meta.isTouched && !meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={id}>{label}</FieldLabel>

			<Input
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
				onChange={(e) => {
					if (props.onChange) {
						props.onChange(e);
					}
					field.handleChange(e.target.value);
				}}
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
