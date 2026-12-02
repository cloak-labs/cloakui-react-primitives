import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import test from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import sharp from "sharp";
import {
  createLinkAdapter,
  usePathname,
  useSearchParams,
} from "@cloakui/react-primitives/tanstack-start";
import { createImageAdapter } from "@cloakui/react-primitives/ResponsiveImage";
import { createImageHandler } from "@cloakui/react-primitives/image-service";

test("an SSR router uses configured CMS origins and preserves literal browser destinations", async () => {
  const Link = createLinkAdapter({
    frontendUrl: "https://books.test",
    cmsOrigins: [" https://editor.test/ ", ""],
  });
  const Home = () =>
    createElement(
      "main",
      null,
      createElement(
        "p",
        null,
        usePathname({ includeSearchParams: true }) +
          "|" +
          useSearchParams().get("q"),
      ),
      ...[
        "https://editor.test/books/",
        "/books/?page=2#list",
        "?q=two",
        "#index",
        "/api/feed",
        "https://books.test.example/about",
      ].map((href) => createElement(Link, { key: href, href }, href)),
    );
  const router = createRouter({
    routeTree: createRootRoute({ component: Home }),
    history: createMemoryHistory({ initialEntries: ["/?q=one"] }),
  });
  await router.load();
  const html = renderToString(createElement(RouterProvider, { router }));
  assert.match(html, /\/\?q=one\|one/);
  for (const href of [
    "/books",
    "/books/?page=2#list",
    "?q=two",
    "#index",
    "/api/feed",
    "https://books.test.example/about",
  ])
    assert.ok(html.includes('href="' + href + '"'), html);
  assert.match(
    html,
    /<a[^>]+target="_blank"[^>]+href="https:\/\/books.test.example\/about"/,
  );
});

test("the portable image props and the Node handler agree on URL, dimensions and format", async (t) => {
  const original = await sharp({
    create: { width: 16, height: 8, channels: 3, background: "red" },
  })
    .png()
    .toBuffer();
  let reads = 0;
  const server = createServer((_req, res) => {
    reads++;
    res.end(original);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const origin = "http://127.0.0.1:" + server.address().port;
  const handle = createImageHandler({
    allowSource: (url) =>
      url.origin === origin && url.pathname.startsWith("/covers/"),
  });
  const { getImageProps } = createImageAdapter({ shouldOptimize: () => true });
  const { props } = getImageProps({
    src: origin + "/covers/book.png",
    width: 8,
    height: 4,
  });
  const request = new Request(new URL(props.src, "http://site.test"));
  const ok = await handle(request);
  assert.equal(ok.headers.get("content-type"), "image/webp");
  const result = await sharp(await ok.arrayBuffer()).metadata();
  assert.deepEqual(
    [result.format, result.width, result.height],
    ["webp", 8, 4],
  );
  assert.equal((await handle(request)).status, 200);
  assert.equal(reads, 1);
  assert.equal(
    (await handle(new Request(request.url.replace("covers", "private"))))
      .status,
    400,
  );
  assert.equal(
    (await handle(new Request(request.url.replace("w=8", "w=5000")))).status,
    400,
  );
  assert.equal(reads, 1);
});
