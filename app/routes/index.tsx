import { createRoute } from "honox/factory";
import Header from "../components/Header.js";
import Toast from "../components/Toast.js";
import ImageGrid from "../islands/ImageGrid.js";

export default createRoute((c) => {
  return c.render(
    <>
      <Header />
      <main class="grid">
        <ImageGrid />
      </main>
      <Toast />
    </>
  );
});
