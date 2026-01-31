import { useState, useEffect } from "hono/jsx/dom";
import type { ImageItem } from "../global.js";
import { CopyIcon } from "../components/Icons.js";

function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showToast(url: string): void {
  const toast = document.getElementById("toast");
  const toastUrl = document.getElementById("toastUrl");
  if (toast && toastUrl) {
    toastUrl.textContent = url;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
  }
}

function updateCount(count: number): void {
  const countEl = document.getElementById("count");
  if (countEl) {
    countEl.textContent = `${count} images`;
  }
}

export default function ImageGrid() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Fetch images on mount
  useEffect(() => {
    async function fetchImages() {
      try {
        const res = await fetch("/api/images");
        const data: ImageItem[] = await res.json();
        const shuffled = shuffle(data);
        setImages(shuffled);
        updateCount(shuffled.length);
      } catch (err) {
        setError("Failed to load images");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchImages();
  }, []);

  // Listen for shuffle events from ShuffleButton
  useEffect(() => {
    const handleShuffle = () => {
      setImages((prev) => shuffle(prev));
    };
    window.addEventListener("shuffle-images", handleShuffle);
    return () => window.removeEventListener("shuffle-images", handleShuffle);
  }, []);

  async function handleCopy(url: string, index: number): Promise<void> {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedIndex(index);
      showToast(url);
      setTimeout(() => setCopiedIndex(null), 600);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }

  if (loading) {
    return (
      <div class="loading">
        <div class="spinner"></div>
      </div>
    );
  }

  if (error) {
    return <div class="loading">{error}</div>;
  }

  return (
    <>
      {images.map((img, index) => (
        <div
          key={img.key}
          class="card"
          onClick={() => handleCopy(img.url, index)}
          onMouseEnter={() => setHoveredIndex(index)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <img src={img.url} alt={img.key} loading="lazy" />
          <div class={`tooltip ${hoveredIndex === index ? "visible" : ""}`}>
            <div class="tooltip-hint">
              <CopyIcon />
              Click to copy URL
            </div>
          </div>
          <div
            class={`copy-feedback ${copiedIndex === index ? "visible" : ""}`}
          >
            Copied!
          </div>
        </div>
      ))}
    </>
  );
}
