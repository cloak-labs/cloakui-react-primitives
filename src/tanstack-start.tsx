import { forwardRef, useMemo, type ComponentProps } from "react";
import { Link as RouterLink, useRouterState } from "@tanstack/react-router";
import {
  Link as BaseLink,
  type LinkProps as BaseProps,
} from "./components/Link.js";

export type LinkProps = BaseProps & { prefetch?: boolean | null };

const InternalLink = forwardRef<
  HTMLAnchorElement,
  Omit<ComponentProps<"a">, "href"> & {
    href: string | { href?: string | null; pathname?: string | null };
    preload?: "intent" | false;
  }
>(function InternalLink({ href, ...props }, ref) {
  return (
    <RouterLink
      {...props}
      ref={ref}
      to={typeof href === "string" ? href : (href.href ?? href.pathname ?? "/")}
    />
  );
});

/** Route internal content links through the local router and preserve literal query strings and fragment links. */
export function createLinkAdapter(
  options: { frontendUrl?: string; cmsOrigins?: readonly string[] } = {},
) {
  const origins = new Set<string>();
  for (const url of [options.frontendUrl, ...(options.cmsOrigins ?? [])]) {
    if (url?.trim()) origins.add(new URL(url.trim()).origin);
  }
  return forwardRef<HTMLAnchorElement, LinkProps>(function Link(
    { href, prefetch, ...props },
    ref,
  ) {
    const absolute = href && URL.canParse(href) ? new URL(href) : undefined;
    if (absolute && origins.has(absolute.origin))
      href = absolute.pathname + absolute.search + absolute.hash;
    const routed =
      !!href &&
      /^\/(?!\/)/.test(href) &&
      !href.startsWith("/api/") &&
      !/[?#]/.test(href) &&
      props.download == null;
    const preload = prefetch == null ? undefined : prefetch ? "intent" : false;
    return (
      <BaseLink
        {...props}
        {...(routed ? { preload } : {})}
        ref={ref}
        href={href}
        frontendUrl={options.frontendUrl}
        internalLinkComponent={routed ? InternalLink : "a"}
      />
    );
  });
}

export function usePathname(options?: { includeSearchParams?: boolean }) {
  return useRouterState({
    select: ({ location }) =>
      (location.pathname.replace(/\/+$/, "") || "/") +
      (options?.includeSearchParams ? location.searchStr : ""),
  });
}

export function useSearchParams() {
  const search = useRouterState({
    select: ({ location }) => location.searchStr,
  });
  return useMemo(() => new URLSearchParams(search), [search]);
}
