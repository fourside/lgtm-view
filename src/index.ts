import { Hono } from "hono";

type Bindings = {
  IMAGES_BUCKET: R2Bucket;
  IMAGES_BASE_URL: string;
};

const app = new Hono<{ Bindings: Bindings }>();

// 画像一覧 API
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

// メインページ
app.get("/", (c) => {
  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LGTM view</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    :root {
      --bg-primary: #0a0a0b;
      --bg-secondary: #141416;
      --bg-card: #1a1a1d;
      --text-primary: #e4e4e7;
      --text-secondary: #71717a;
      --accent: #3b82f6;
      --accent-hover: #60a5fa;
      --success: #22c55e;
      --border: #27272a;
    }

    body {
      font-family: 'JetBrains Mono', monospace;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      padding: 2rem;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
    }

    .header h1 {
      font-size: 1.25rem;
      font-weight: 600;
      letter-spacing: -0.02em;
    }

    .header .count {
      color: var(--text-secondary);
      font-size: 0.875rem;
    }

    /* Shuffle Button */
    .shuffle-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.625rem 1rem;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .shuffle-btn:hover {
      background: var(--bg-card);
      border-color: var(--accent);
    }

    .shuffle-btn:active {
      transform: scale(0.97);
    }

    .shuffle-btn svg {
      width: 16px;
      height: 16px;
      transition: transform 0.3s ease;
    }

    .shuffle-btn:hover svg {
      transform: rotate(180deg);
    }

    /* Grid */
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }

    /* Image Card */
    .card {
      position: relative;
      aspect-ratio: 1;
      background: var(--bg-card);
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.5);
    }

    .card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .card:hover img {
      transform: scale(1.05);
    }

    /* Tooltip */
    .tooltip {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 0.75rem;
      background: linear-gradient(transparent, rgba(0, 0, 0, 0.9));
      color: var(--text-primary);
      font-size: 0.75rem;
      opacity: 0;
      transform: translateY(4px);
      transition: opacity 0.2s ease, transform 0.2s ease;
      transition-delay: 0s;
      pointer-events: none;
    }

    .card:hover .tooltip {
      opacity: 1;
      transform: translateY(0);
      transition-delay: 1s;
    }

    .tooltip-hint {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      color: var(--text-secondary);
    }

    .tooltip-hint svg {
      width: 12px;
      height: 12px;
    }

    /* Copy Feedback */
    .copy-feedback {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0.8);
      background: var(--success);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 600;
      opacity: 0;
      pointer-events: none;
      transition: all 0.2s ease;
    }

    .card.copied .copy-feedback {
      opacity: 1;
      transform: translate(-50%, -50%) scale(1);
    }

    /* Toast Notification */
    .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%) translateY(100px);
      background: var(--bg-card);
      border: 1px solid var(--border);
      padding: 0.875rem 1.25rem;
      border-radius: 10px;
      font-size: 0.875rem;
      display: flex;
      align-items: center;
      gap: 0.625rem;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
      opacity: 0;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      z-index: 1000;
    }

    .toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    .toast svg {
      width: 18px;
      height: 18px;
      color: var(--success);
    }

    .toast-url {
      color: var(--text-secondary);
      font-size: 0.75rem;
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Loading */
    .loading {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 200px;
      color: var(--text-secondary);
    }

    .spinner {
      width: 24px;
      height: 24px;
      border: 2px solid var(--border);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    /* Responsive */
    @media (max-width: 640px) {
      body {
        padding: 1rem;
      }

      .header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
      }

      .grid {
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 0.75rem;
      }
    }
  </style>
</head>
<body>
  <header class="header">
    <div>
      <h1>R2 Gallery</h1>
      <span class="count" id="count">Loading...</span>
    </div>
    <button class="shuffle-btn" id="shuffleBtn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="16 3 21 3 21 8"></polyline>
        <line x1="4" y1="20" x2="21" y2="3"></line>
        <polyline points="21 16 21 21 16 21"></polyline>
        <line x1="15" y1="15" x2="21" y2="21"></line>
        <line x1="4" y1="4" x2="9" y2="9"></line>
      </svg>
      Shuffle
    </button>
  </header>

  <main class="grid" id="grid">
    <div class="loading">
      <div class="spinner"></div>
    </div>
  </main>

  <!-- Toast Notification -->
  <div class="toast" id="toast">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
    <div>
      <div>Copied to clipboard</div>
      <div class="toast-url" id="toastUrl"></div>
    </div>
  </div>

  <script>
    let images = [];
    const grid = document.getElementById('grid');
    const countEl = document.getElementById('count');
    const shuffleBtn = document.getElementById('shuffleBtn');
    const toast = document.getElementById('toast');
    const toastUrl = document.getElementById('toastUrl');

    // Fisher-Yates shuffle
    function shuffle(array) {
      const arr = [...array];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    // Render grid
    function render(imageList) {
      grid.innerHTML = imageList.map(img => \`
        <div class="card" data-url="\${img.url}">
          <img src="\${img.url}" alt="\${img.key}" loading="lazy">
          <div class="tooltip">
            <div class="tooltip-hint">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
              Click to copy URL
            </div>
          </div>
          <div class="copy-feedback">Copied!</div>
        </div>
      \`).join('');
    }

    // Show toast
    function showToast(url) {
      toastUrl.textContent = url;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2500);
    }

    // Copy to clipboard
    async function copyUrl(card, url) {
      try {
        await navigator.clipboard.writeText(url);
        card.classList.add('copied');
        showToast(url);
        setTimeout(() => card.classList.remove('copied'), 600);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }

    // Event delegation for card clicks
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.card');
      if (card) {
        const url = card.dataset.url;
        copyUrl(card, url);
      }
    });

    // Shuffle button
    shuffleBtn.addEventListener('click', () => {
      images = shuffle(images);
      render(images);
    });

    // Fetch images
    async function init() {
      try {
        const res = await fetch('/api/images');
        images = await res.json();
        images = shuffle(images);
        countEl.textContent = \`\${images.length} images\`;
        render(images);
      } catch (err) {
        grid.innerHTML = '<div class="loading">Failed to load images</div>';
        console.error(err);
      }
    }

    init();
  </script>
</body>
</html>`;

  return c.html(html);
});

export default app;
