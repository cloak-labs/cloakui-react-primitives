import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DeferredImage } from "../dist/components/DeferredImage.js";
import { ImageLoadingContext } from "../dist/components/ImageLoadingContext.js";

const image = {
  src: "/slide.jpg",
  srcSet: "/small.jpg 320w, /slide.jpg 800w",
  width: 800,
  height: 600,
  alt: "Second slide",
  loading: "lazy",
};

function renderSlide(active, eager, fallback) {
  return renderToStaticMarkup(
    createElement(
      ImageLoadingContext.Provider,
      { value: active },
      createElement(
        DeferredImage,
        { eager, getFallbackProps: fallback },
        createElement("img", image),
      ),
    ),
  );
}

test("inactive slides keep their geometry and request the real source only inside noscript", () => {
  const [placeholder, fallback] = renderSlide(false, false, () => image).split(
    "<noscript>",
  );
  assert.match(placeholder, /src="data:image\/gif/);
  assert.match(placeholder, /alt="Second slide"/);
  assert.match(placeholder, /width="800" height="600"/);
  assert.doesNotMatch(placeholder, /slide\.jpg|small\.jpg/);
  assert.match(fallback, /src="\/slide\.jpg"/);
  assert.match(fallback, /srcSet="\/small\.jpg 320w, \/slide\.jpg 800w"/i);
});

test("visible and priority images use the decorated framework image directly", () => {
  for (const [active, eager] of [
    [true, false],
    [false, true],
  ]) {
    const html = renderSlide(active, eager, () =>
      assert.fail("unexpected fallback"),
    );
    assert.match(html, /src="\/slide\.jpg"/);
    assert.doesNotMatch(html, /noscript|data-deferred-image/);
  }
});
