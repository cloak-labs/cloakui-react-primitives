"use client";
import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useContext, useEffect, useRef } from "react";
import { ImageLoadingContext } from "./ImageLoadingContext.js";
/** Keep inactive carousel media out of the browser's fetch queue until its slide becomes visible. */
export const DeferredImage = forwardRef(function DeferredImage({ eager, getFallbackProps, children }, ref) {
    const active = useContext(ImageLoadingContext);
    const seen = useRef(active);
    useEffect(() => {
        if (active)
            seen.current = true;
    }, [active]);
    if (active || seen.current || eager)
        return children;
    const props = getFallbackProps();
    return (_jsxs(_Fragment, { children: [_jsx("img", { ...props, ref: ref, "data-deferred-image": "", src: "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=", srcSet: undefined, onLoad: undefined, onError: undefined }), _jsxs("noscript", { children: [_jsx("style", { children: "img[data-deferred-image]{display:none}" }), _jsx("img", { ...props })] })] }));
});
