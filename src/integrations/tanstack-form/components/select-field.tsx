import { useSelector } from "@tanstack/react-form";
import { type ComponentProps, useId } from "react";

import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "#/components/ui/field";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { useFieldContext } from "#/integrations/tanstack-form/context";

type SelectFieldProps = {
	items: { value: string; label: string }[];
	className?: string;
} & Omit<
	ComponentProps<typeof Select>,
	"name" | "value" | "defaultValue" | "onChange" | "onBlur"
> & {
		label: string;
		description?: string;
	};

export function SelectField({
	label,
	description,
	id: providedId,
	items,
	className,
	...props
}: SelectFieldProps) {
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

			<Select
				{...props}
				id={id}
				name={field.name}
				defaultValue={field.state.value}
				onValueChange={(v) => field.handleChange(v as string)}
				aria-invalid={isInvalid}
				aria-describedby={
					[
						description ? `${id}-description` : null,
						isInvalid ? `${id}-error` : null,
					]
						.filter(Boolean)
						.join(" ") || undefined
				}
			>
				<SelectTrigger className={className} onBlur={field.handleBlur}>
					<SelectValue />
				</SelectTrigger>
				<SelectContent className={className}>
					{items.map((item) => (
						<div key={item.value} className="flex items-center gap-2">
							<SelectItem key={item.value} value={item.value}>
								{item.label}
							</SelectItem>
						</div>
					))}
				</SelectContent>
			</Select>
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
