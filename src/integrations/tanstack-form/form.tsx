import { createFormHook } from "@tanstack/react-form";
import { CheckboxField } from "#/integrations/tanstack-form/components/checkbox-field";
import { InputField } from "#/integrations/tanstack-form/components/input-field";
import { RadioGroupField } from "#/integrations/tanstack-form/components/radio-group-field";
import { SelectField } from "#/integrations/tanstack-form/components/select-field";
import { SubmitButton } from "#/integrations/tanstack-form/components/submit-button";
import {
	fieldContext,
	formContext,
} from "#/integrations/tanstack-form/context";

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {
		InputField,
		RadioGroupField,
		SelectField,
		CheckboxField,
	},
	formComponents: {
		SubmitButton,
	},
});
