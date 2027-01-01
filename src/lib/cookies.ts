import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

// TanStack decodes request cookies. Decode the browser value once as well.
export const readCookie = createIsomorphicFn()
	.server((name: string) => getCookie(name))
	.client((name: string) => {
		try {
			const prefix = `${name}=`;
			const pair = document.cookie
				.split(";")
				.map((item) => item.trim())
				.find((item) => item.startsWith(prefix));
			return pair ? decodeURIComponent(pair.slice(prefix.length)) : undefined;
		} catch {
			// Storage may be blocked or the cookie may contain malformed escapes.
			return undefined;
		}
	});

// For non-sensitive preferences only. Keep writes synchronous for immediate reloads.
export function writePreferenceCookie(
	name: string,
	value: string,
	maxAge: number,
) {
	if (!/^[\w.-]+$/.test(name) || !Number.isSafeInteger(maxAge) || maxAge < 0) {
		throw new TypeError("Invalid cookie name or lifetime");
	}
	try {
		const secure = location.protocol === "https:" ? "; Secure" : "";
		// biome-ignore lint/suspicious/noDocumentCookie: We need to use these immediately and CookieStore api is async
		document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
		return true;
	} catch {
		// The editor should still work when the browser denies access.
		return false;
	}
}
