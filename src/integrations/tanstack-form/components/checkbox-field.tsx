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
	"name" | "value" | "defaultValue"
> & {
	label: string;
	description?: string;
};

export function CheckboxField({
	label,
	description,
	id: providedId,
	className,
	...props
}: CheckboxFieldProps) {
	const field = useFieldContext<boolean>();
	const generatedId = useId();
	const id = providedId ?? generatedId;

	const meta = useSelector(field.store, (state) => state.meta);
	const isInvalid = meta.isTouched && !meta.isValid;

	return (
		<Field
			data-invalid={isInvalid}
			className={typeof className === "string" ? className : ""}
		>
			<div className="flex gap-3">
				<Checkbox
					{...props}
					id={id}
					name={field.name}
					checked={field.state.value}
					className="rounded-sm"
					onBlur={(e) => {
						if (props.onBlur) {
							props.onBlur(e);
						}
						field.handleBlur();
					}}
					onCheckedChange={(checked, event) => {
						if (props.onCheckedChange) {
							props.onCheckedChange(checked, event);
						}
						field.handleChange(checked === true);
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
				<FieldLabel htmlFor={id}>{label}</FieldLabel>
			</div>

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
