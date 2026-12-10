# cloakui-react-primitives

A collection of React "primitive" components used throughout CloakUI.

## Deferred carousel images

Wrap a framework image in `DeferredImage` from `@cloakui/react-primitives/DeferredImage` and supply `getFallbackProps` returning its native image attributes. A carousel sets `ImageLoadingContext` to false for inactive slides. The primitive preserves their layout with a transparent image and puts the real source in a `noscript` fallback. Once a slide becomes active its image stays mounted. The `eager` prop always renders the decorated image. Both the Next.js and Astro adapters use this primitive.

## TanStack Start

The optional `@cloakui/react-primitives/tanstack-start` entry point integrates the TanStack React Router peer. Configure public origins once to turn absolute CMS links into local navigations. Use `usePathname` and `useSearchParams` to follow the router during SSR and client navigation.

```tsx
import { createLinkAdapter } from "@cloakui/react-primitives/tanstack-start";
import { createImageAdapter } from "@cloakui/react-primitives/ResponsiveImage";

export const Link = createLinkAdapter({
  frontendUrl: "https://library.example",
  cmsOrigins: ["https://editor.example"],
});
export const { Image, getImageProps } = createImageAdapter({
  linkComponent: Link,
  shouldOptimize: src => src.startsWith("https://media.example/covers/"),
});
```

For Node image optimization, install the optional `sharp` peer. Create one handler per site in a server-only module. Its default URL contract matches the responsive image adapter. Each instance uses a bounded in-memory WebP cache. Supply an explicit allowlist for original images.

```ts
import { createImageHandler } from "@cloakui/react-primitives/image-service";

export const image = createImageHandler({
  allowSource: url => url.origin === "https://media.example" && url.pathname.startsWith("/covers/"),
});
```

Bind `GET: ({ request }) => image(request)` to the `/_image` server route. An application using its own image service can supply `formatUrl` to `createImageAdapter`. [TanStack Start server routes](https://tanstack.com/start/latest/docs/framework/react/guide/server-routes)
