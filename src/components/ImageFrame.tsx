import React from "react";
import { cx } from "@cloakui/styles";
import type { TImageProps } from "@cloakui/types";
import { Link, type LinkProps } from "./Link.js";

export type ImageCntrRef = React.Ref<HTMLDivElement> | React.Ref<HTMLElement>;

export type ImageFrameProps = Pick<
  TImageProps<React.CSSProperties>,
  | "href"
  | "target"
  | "caption"
  | "captionClassName"
  | "cntrClassName"
  | "cntrStyle"
> & {
  cntrElement?:
    | React.ElementType<React.HTMLAttributes<HTMLElement>>
    | React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  cntrRef?: ImageCntrRef;
  onClick?: React.MouseEventHandler<HTMLImageElement>;
  linkComponent?: React.ComponentType<LinkProps>;
  children: React.ReactNode;
};

/** Accessible caption, optional link and custom container shared by image adapters. */
export function ImageFrame({
  children: image,
  linkComponent: ImageLink = Link,
  href,
  target,
  caption,
  cntrElement,
  cntrRef,
  cntrClassName,
  cntrStyle,
  captionClassName,
  onClick,
}: ImageFrameProps) {
  const Wrapper = caption ? "figure" : "div";

  const elementOnClick = React.isValidElement(cntrElement)
    ? cntrElement.props.onClick
    : undefined;

  const instanceOnClick = onClick as unknown as
    | React.MouseEventHandler<HTMLElement>
    | undefined;

  const cntrProps: React.HTMLAttributes<HTMLElement> & {
    style?: React.CSSProperties;
  } = {
    className: cx(
      "group relative flex flex-col",
      onClick && "cursor-pointer",
      React.isValidElement(cntrElement)
        ? cntrElement.props.className
        : undefined,
      cntrClassName,
    ), // this relative wrapper is important
    style: {
      ...(React.isValidElement(cntrElement)
        ? cntrElement.props.style
        : undefined),
      ...cntrStyle,
    },
    onClick:
      elementOnClick || instanceOnClick
        ? (e) => {
            elementOnClick?.(e);
            instanceOnClick?.(e);
          }
        : undefined,
  };

  const children = (
    <>
      <ImageLink
        href={href}
        // it's important to conditionally add classNames only when href is present, because classNames can't be applied to a Fragment (the fallback):
        {...(href ? { target, className: "h-full relative" } : {})}
        fallbackAs={React.Fragment}
      >
        {image}
      </ImageLink>
      {caption && (
        <figcaption
          className={captionClassName}
          dangerouslySetInnerHTML={{
            __html: caption,
          }}
        />
      )}
    </>
  );

  if (React.isValidElement(cntrElement)) {
    return React.cloneElement(
      cntrElement,
      { ...cntrProps, ref: cntrRef } as unknown as Record<string, unknown>,
      children,
    );
  }

  if (cntrElement) {
    return React.createElement(
      cntrElement,
      { ...cntrProps, ref: cntrRef } as unknown as Record<string, unknown>,
      children,
    );
  }

  return (
    <Wrapper {...cntrProps} ref={cntrRef as unknown as React.Ref<any>}>
      {children}
    </Wrapper>
  );
}
