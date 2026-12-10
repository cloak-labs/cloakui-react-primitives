import { type LinkProps as BaseProps } from "./components/Link.js";
export type LinkProps = BaseProps & {
    prefetch?: boolean | null;
};
/** Route internal content links through the local router and preserve literal query strings and fragment links. */
export declare function createLinkAdapter(options?: {
    frontendUrl?: string;
    cmsOrigins?: readonly string[];
}): import("react").ForwardRefExoticComponent<Omit<LinkProps, "ref"> & import("react").RefAttributes<HTMLAnchorElement>>;
export declare function usePathname(options?: {
    includeSearchParams?: boolean;
}): string;
export declare function useSearchParams(): URLSearchParams;
//# sourceMappingURL=tanstack-start.d.ts.map