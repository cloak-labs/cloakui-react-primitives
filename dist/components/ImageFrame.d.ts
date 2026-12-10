import React from "react";
import type { TImageProps } from "@cloakui/types";
import { type LinkProps } from "./Link.js";
export type ImageCntrRef = React.Ref<HTMLDivElement> | React.Ref<HTMLElement>;
export type ImageFrameProps = Pick<TImageProps<React.CSSProperties>, "href" | "target" | "caption" | "captionClassName" | "cntrClassName" | "cntrStyle"> & {
    cntrElement?: React.ElementType<React.HTMLAttributes<HTMLElement>> | React.ReactElement<React.HTMLAttributes<HTMLElement>>;
    cntrRef?: ImageCntrRef;
    onClick?: React.MouseEventHandler<HTMLImageElement>;
    linkComponent?: React.ComponentType<LinkProps>;
    children: React.ReactNode;
};
/** Accessible caption, optional link and custom container shared by image adapters. */
export declare function ImageFrame({ children: image, linkComponent: ImageLink, href, target, caption, cntrElement, cntrRef, cntrClassName, cntrStyle, captionClassName, onClick, }: ImageFrameProps): React.JSX.Element;
//# sourceMappingURL=ImageFrame.d.ts.map