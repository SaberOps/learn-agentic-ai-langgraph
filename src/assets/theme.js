// Runs before first paint, so a saved theme never flashes.
try {
  const saved = localStorage.getItem("theme");
  if (saved) document.documentElement.dataset.theme = saved;
} catch {}
document.documentElement.classList.add("js");
