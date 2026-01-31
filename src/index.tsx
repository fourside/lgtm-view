import { Hono } from "hono";
import { Gallery } from "./components/Gallery";

const app = new Hono<{ Bindings: Env }>();

app.get("/api/images", async (c) => {
  const bucket = c.env.IMAGES_BUCKET;
  const baseUrl = c.env.IMAGES_BASE_URL;

  const listed = await bucket.list({ limit: 1000 });

  const images = listed.objects
    .filter((obj) => /\.(jpe?g|png|gif|webp)$/i.test(obj.key))
    .map((obj) => ({
      key: obj.key,
      url: `${baseUrl}/${obj.key}`,
      size: obj.size,
    }));

  return c.json(images);
});

app.get("/", (c) => {
  return c.html(<Gallery />);
});

export default app;
