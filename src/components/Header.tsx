import { ShuffleIcon } from "./Icons";

export const Header = () => (
  <header class="header">
    <div>
      <h1>LGTMs</h1>
      <span class="count" id="count">
        Loading...
      </span>
    </div>
    <button class="shuffle-btn" id="shuffleBtn">
      <ShuffleIcon />
      Shuffle
    </button>
  </header>
);
