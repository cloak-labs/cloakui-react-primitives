import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from "react";
import { cx } from "@cloakui/styles";
import { Link } from "./Link";
/** Accessible caption, optional link and custom container shared by image adapters. */
export function ImageFrame({ children: image, linkComponent: ImageLink = Link, href, target, caption, cntrElement, cntrRef, cntrClassName, cntrStyle, captionClassName, onClick, }) {
    const Wrapper = caption ? "figure" : "div"; // important for accessiblity reasons to wrap image with <figure> when it has an accompanying caption
    const elementOnClick = React.isValidElement(cntrElement)
        ? cntrElement.props.onClick
        : undefined;
    const instanceOnClick = onClick;
    const cntrProps = {
        className: cx("group relative flex flex-col", onClick && "cursor-pointer", React.isValidElement(cntrElement)
            ? cntrElement.props.className
            : undefined, cntrClassName), // this relative wrapper is important
        style: {
            ...(React.isValidElement(cntrElement)
                ? cntrElement.props.style
                : undefined),
            ...cntrStyle,
        },
        onClick: elementOnClick || instanceOnClick
            ? (e) => {
                elementOnClick?.(e);
                instanceOnClick?.(e);
            }
            : undefined,
    };
    const children = (_jsxs(_Fragment, { children: [_jsx(ImageLink, { href: href, ...(href ? { target, className: "h-full relative" } : {}), fallbackAs: React.Fragment, children: image }), caption && (_jsx("figcaption", { className: captionClassName, dangerouslySetInnerHTML: {
                    __html: caption,
                } }))] }));
    if (React.isValidElement(cntrElement)) {
        return React.cloneElement(cntrElement, { ...cntrProps, ref: cntrRef }, children);
    }
    if (cntrElement) {
        return React.createElement(cntrElement, { ...cntrProps, ref: cntrRef }, children);
    }
    return (_jsx(Wrapper, { ...cntrProps, ref: cntrRef, children: children }));
}
