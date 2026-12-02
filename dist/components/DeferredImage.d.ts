import React from "react";
type Props = {
    eager?: boolean;
    getFallbackProps: () => React.ComponentPropsWithoutRef<"img">;
    children: React.ReactNode;
};
/** Keep inactive carousel media out of the browser's fetch queue until its slide becomes visible. */
export declare const DeferredImage: React.ForwardRefExoticComponent<Props & React.RefAttributes<HTMLImageElement>>;
export {};
//# sourceMappingURL=DeferredImage.d.ts.map