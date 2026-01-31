import ShuffleButton from "../islands/ShuffleButton.js";

export default function Header() {
  return (
    <header class="header">
      <div>
        <h1>LGTMs</h1>
        <span class="count" id="count">Loading...</span>
      </div>
      <ShuffleButton />
    </header>
  );
}
