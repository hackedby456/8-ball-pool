const form = document.querySelector("#load-form");
const address = document.querySelector("#address");
const frame = document.querySelector("#frame");
const empty = document.querySelector("#empty");
const status = document.querySelector("#status");
const historyStack = [];
let historyIndex = -1;

function proxyAddress(url) {
  return "/proxy?url=" + encodeURIComponent(url);
}
function load(url, remember = true) {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    const clean = parsed.toString();
    address.value = clean;
    frame.src = proxyAddress(clean);
    frame.hidden = false;
    empty.hidden = true;
    status.textContent = clean;
    if (remember) {
      historyStack.splice(historyIndex + 1);
      historyStack.push(clean);
      historyIndex = historyStack.length - 1;
    }
  } catch {
    status.textContent = "Enter a valid http:// or https:// URL.";
  }
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  load(address.value.trim());
});
document.querySelector("#back").addEventListener("click", () => {
  if (historyIndex > 0) load(historyStack[--historyIndex], false);
});
document.querySelector("#forward").addEventListener("click", () => {
  if (historyIndex < historyStack.length - 1) load(historyStack[++historyIndex], false);
});
document.querySelector("#reload").addEventListener("click", () => {
  if (historyIndex >= 0) load(historyStack[historyIndex], false);
});
document.querySelector("#fullscreen").addEventListener("click", async () => {
  const viewer = document.querySelector("#viewer");
  if (!document.fullscreenElement) await viewer.requestFullscreen?.();
  else await document.exitFullscreen?.();
});
frame.addEventListener("load", () => {
  if (!frame.hidden) status.textContent = address.value;
});
fetch("/api/config").then((r) => r.json()).then((config) => {
  const label = document.querySelector("#allowlist");
  label.textContent = config.configured
    ? "Allowed: " + config.allowedHosts.join(", ")
    : "Setup needed · configure ALLOWED_HOSTS";
}).catch(() => {
  document.querySelector("#allowlist").textContent = "Proxy server not connected";
});