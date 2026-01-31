import { ShuffleIcon } from "../components/Icons.js";

export default function ShuffleButton() {
  function handleClick() {
    window.dispatchEvent(new CustomEvent("shuffle-images"));
  }

  return (
    <button class="shuffle-btn" onClick={handleClick}>
      <ShuffleIcon />
      Shuffle
    </button>
  );
}
