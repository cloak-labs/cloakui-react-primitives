# cloakui-react-primitives

A collection of React "primitive" components used throughout CloakUI.

## Deferred carousel images

Wrap a framework image in `DeferredImage` from `@cloakui/react-primitives/DeferredImage` and supply `getFallbackProps` returning its native image attributes. A carousel sets `ImageLoadingContext` to false for inactive slides. The primitive preserves their layout with a transparent image and puts the real source in a `noscript` fallback. Once a slide becomes active its image stays mounted. The `eager` prop always renders the decorated image. Both the Next.js and Astro adapters use this primitive.
