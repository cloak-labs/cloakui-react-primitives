"use client";
import React, { forwardRef, useContext, useEffect, useRef } from "react";
import { ImageLoadingContext } from "./ImageLoadingContext.js";

type Props = {
  eager?: boolean;
  getFallbackProps: () => React.ComponentPropsWithoutRef<"img">;
  children: React.ReactNode;
};

/** Keep inactive carousel media out of the browser's fetch queue until its slide becomes visible. */
export const DeferredImage = forwardRef<HTMLImageElement, Props>(
  function DeferredImage({ eager, getFallbackProps, children }, ref) {
    const active = useContext(ImageLoadingContext);
    const seen = useRef(active);
    useEffect(() => {
      if (active) seen.current = true;
    }, [active]);
    if (active || seen.current || eager) return children;
    const props = getFallbackProps();
    return (
      <>
        <img
          {...props}
          ref={ref}
          data-deferred-image=""
          src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
          srcSet={undefined}
          onLoad={undefined}
          onError={undefined}
        />
        <noscript>
          <style>{"img[data-deferred-image]{display:none}"}</style>
          <img {...props} />
        </noscript>
      </>
    );
  },
);
