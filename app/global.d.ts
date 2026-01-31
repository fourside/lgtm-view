declare module "hono" {
  interface Env {
    Bindings: {
      IMAGES_BUCKET: R2Bucket;
      IMAGES_BASE_URL: string;
    };
  }
  interface ContextRenderer {
    (
      content: string | Promise<string>,
      props?: { title?: string }
    ): Response | Promise<Response>;
  }
}

export interface ImageItem {
  key: string;
  url: string;
}
