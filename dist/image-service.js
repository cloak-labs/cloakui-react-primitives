import sharp from "sharp";
import { LRUCache } from "lru-cache";
/** Node image handler for the default createImageAdapter URL format. Configure trusted origins and paths per site. */
export function createImageHandler(options) {
    const ttl = options.ttl ?? 86_400_000;
    const maxSize = options.maxBytes ?? 64 * 1024 * 1024;
    if (!Number.isSafeInteger(maxSize) ||
        maxSize <= 0 ||
        !Number.isFinite(ttl) ||
        ttl <= 0)
        throw new RangeError("The image cache requires a positive byte limit and TTL.");
    const images = new LRUCache({
        maxSize,
        sizeCalculation: (bytes) => bytes.length,
        ttl,
        async fetchMethod(key, _previous, { signal }) {
            const [src, width, quality] = JSON.parse(key);
            const response = await fetch(src, { redirect: "error", signal });
            if (!response.ok)
                throw new Error("Source image unavailable.");
            return sharp(Buffer.from(await response.arrayBuffer()))
                .resize({ width, withoutEnlargement: true })
                .webp({ quality })
                .toBuffer();
        },
    });
    return async (request) => {
        const query = new URL(request.url).searchParams;
        const href = query.get("href");
        const src = href && URL.canParse(href) ? new URL(href) : undefined;
        const width = Number(query.get("w"));
        const quality = Number(query.get("q"));
        if (!src ||
            !["http:", "https:"].includes(src.protocol) ||
            src.username ||
            src.password ||
            !options.allowSource(src) ||
            query.get("f") !== "webp" ||
            !Number.isInteger(width) ||
            width < 1 ||
            width > 3840 ||
            !Number.isInteger(quality) ||
            quality < 1 ||
            quality > 100)
            return new Response(null, { status: 400 });
        try {
            const bytes = await images.fetch(JSON.stringify([src.href, width, quality]));
            if (bytes)
                return new Response(new Uint8Array(bytes), {
                    headers: {
                        "Content-Type": "image/webp",
                        "Cache-Control": "public, max-age=" + Math.floor(ttl / 1000),
                    },
                });
        }
        catch {
            /* Upstream failures are retried on the next read. */
        }
        return new Response(null, { status: 502 });
    };
}
