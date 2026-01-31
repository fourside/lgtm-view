import { createRoute } from "honox/factory";

const IMAGE_EXTENSION_PATTERN = /\.(jpe?g|png|gif|webp)$/i;
const DEFAULT_BASE_URL = "https://lgtm.fourside.dev";

export default createRoute(async (c) => {
  const bucket = c.env.IMAGES_BUCKET;
  const baseUrl = c.env.IMAGES_BASE_URL ?? DEFAULT_BASE_URL;

  // Return mock data in development where R2 binding is unavailable
  if (!bucket) {
    return c.json([
      { key: "sample1.png", url: `${baseUrl}/sample1.png` },
      { key: "sample2.jpg", url: `${baseUrl}/sample2.jpg` },
      { key: "sample3.gif", url: `${baseUrl}/sample3.gif` },
    ]);
  }

  const listed = await bucket.list({ limit: 1000 });

  const images = listed.objects
    .filter((obj) => IMAGE_EXTENSION_PATTERN.test(obj.key))
    .map((obj) => ({
      key: obj.key,
      url: `${baseUrl}/${obj.key}`,
    }));

  return c.json(images);
});
