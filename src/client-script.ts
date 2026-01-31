export const clientScript = `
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
`;
