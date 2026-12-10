/** Node image handler for the default createImageAdapter URL format. Configure trusted origins and paths per site. */
export declare function createImageHandler(options: {
    allowSource: (url: URL) => boolean;
    maxBytes?: number;
    ttl?: number;
}): (request: Request) => Promise<Response>;
//# sourceMappingURL=image-service.d.ts.map