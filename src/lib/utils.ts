import type * as React from "react";

export function composeRefs<T>(...refs: React.Ref<T>[]): React.RefCallback<T> {
	return (instance: T) => {
		refs.forEach((ref) => {
			if (typeof ref === "function") {
				ref(instance);
			} else if (ref && typeof ref === "object" && "current" in ref) {
				(ref as React.RefObject<T>).current = instance;
			}
		});
	};
}
