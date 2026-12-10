import React from "react";
import { isAnchorLink } from "@cloakui/utils";
function stripTrailingSlash(url) {
    if (!url)
        return "";
    if (url === "/")
        return url;
    return url.replace(/\/$/, "");
}
export const Link = React.forwardRef(({ href, openInNewTab = true, internalLinkComponent = "a", frontendUrl, fallbackAs: Fallback = "span", children, ...props }, ref) => {
    if (!href || href === "#") {
        if (!Fallback)
            return children;
        if (React.isValidElement(Fallback))
            return Fallback;
        // Fragments can't accept refs (React 19 warns / IO consumers crash).
        const fallbackProps = Fallback === React.Fragment ? { ...props } : { ref, ...props };
        return React.createElement(Fallback, fallbackProps, children);
    }
    let currentURL;
    if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        currentURL = `${url.protocol}//${url.host}`;
    }
    else {
        currentURL = frontendUrl;
    }
    const hrefString = href.toString();
    const absolute = URL.canParse(hrefString) ? new URL(hrefString) : undefined;
    const isInternalLink = (absolute &&
        currentURL &&
        URL.canParse(currentURL) &&
        absolute.origin === new URL(currentURL).origin) ||
        (hrefString.startsWith("/") &&
            !hrefString.startsWith("//") &&
            !hrefString.startsWith("/api/"));
    if (hrefString.startsWith("?") || isAnchorLink(hrefString, currentURL)) {
        return React.createElement("a", { ref, href: hrefString, ...props }, children);
    }
    if (isInternalLink) {
        const Comp = internalLinkComponent;
        return React.createElement(Comp, { ref, href: stripTrailingSlash(href), ...props }, children);
    }
    let finalHref = hrefString;
    if (!finalHref.startsWith("/") &&
        !finalHref.startsWith("http") &&
        !finalHref.startsWith("mailto:") &&
        !finalHref.startsWith("tel:"))
        finalHref = `https://${finalHref}`;
    return React.createElement("a", {
        target: openInNewTab ? "_blank" : undefined,
        rel: "noopener noreferrer",
        ref,
        href: finalHref,
        ...props,
    }, children);
});
Link.displayName = "Link";
