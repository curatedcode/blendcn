import type { ComponentProps } from "react";

import { Button } from "#/components/ui/button";
import { useFormContext } from "#/integrations/tanstack-form/context";

type SubmitButtonProps = ComponentProps<typeof Button> & {
	loadingText?: string;
};

export function SubmitButton({
	children,
	loadingText = "Submitting...",
	disabled,
	...props
}: SubmitButtonProps) {
	const form = useFormContext();

	return (
		<form.Subscribe
			selector={(state) => [state.canSubmit, state.isSubmitting] as const}
		>
			{([canSubmit, isSubmitting]) => (
				<Button
					{...props}
					type="submit"
					disabled={disabled || !canSubmit || isSubmitting}
				>
					{isSubmitting ? loadingText : children}
				</Button>
			)}
		</form.Subscribe>
	);
}
