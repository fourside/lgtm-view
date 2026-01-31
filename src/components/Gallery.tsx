import { Layout } from "./Layout";
import { Header } from "./Header";
import { CheckIcon } from "./Icons";

export const Gallery = () => (
  <Layout>
    <Header />

    <main class="grid" id="grid">
      <div class="loading">
        <div class="spinner"></div>
      </div>
    </main>

    <div class="toast" id="toast">
      <CheckIcon />
      <div>
        <div>Copied to clipboard</div>
        <div class="toast-url" id="toastUrl"></div>
      </div>
    </div>
  </Layout>
);
