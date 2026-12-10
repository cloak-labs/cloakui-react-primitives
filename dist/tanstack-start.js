import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef, useMemo } from "react";
import { Link as RouterLink, useRouterState } from "@tanstack/react-router";
import { Link as BaseLink, } from "./components/Link.js";
const InternalLink = forwardRef(function InternalLink({ href, ...props }, ref) {
    return (_jsx(RouterLink, { ...props, ref: ref, to: typeof href === "string" ? href : (href.href ?? href.pathname ?? "/") }));
});
/** Route internal content links through the local router and preserve literal query strings and fragment links. */
export function createLinkAdapter(options = {}) {
    const origins = new Set();
    for (const url of [options.frontendUrl, ...(options.cmsOrigins ?? [])]) {
        if (url?.trim())
            origins.add(new URL(url.trim()).origin);
    }
    return forwardRef(function Link({ href, prefetch, ...props }, ref) {
        const absolute = href && URL.canParse(href) ? new URL(href) : undefined;
        if (absolute && origins.has(absolute.origin))
            href = absolute.pathname + absolute.search + absolute.hash;
        const routed = !!href &&
            /^\/(?!\/)/.test(href) &&
            !href.startsWith("/api/") &&
            !/[?#]/.test(href) &&
            props.download == null;
        const preload = prefetch == null ? undefined : prefetch ? "intent" : false;
        return (_jsx(BaseLink, { ...props, ...(routed ? { preload } : {}), ref: ref, href: href, frontendUrl: options.frontendUrl, internalLinkComponent: routed ? InternalLink : "a" }));
    });
}
export function usePathname(options) {
    return useRouterState({
        select: ({ location }) => (location.pathname.replace(/\/+$/, "") || "/") +
            (options?.includeSearchParams ? location.searchStr : ""),
    });
}
export function useSearchParams() {
    const search = useRouterState({
        select: ({ location }) => location.searchStr,
    });
    return useMemo(() => new URLSearchParams(search), [search]);
}
