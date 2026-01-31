import { CheckIcon } from "./Icons.js";

export default function Toast() {
  return (
    <div class="toast" id="toast">
      <CheckIcon />
      <div>
        <div>Copied to clipboard</div>
        <div class="toast-url" id="toastUrl"></div>
      </div>
    </div>
  );
}
