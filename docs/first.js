// Runs before the first paint: the logo builds itself once per visit, never for those who asked for less motion.
try {
  if (!sessionStorage.getItem("wyaf-open") && !matchMedia("(prefers-reduced-motion: reduce)").matches && !location.hash) {
    document.documentElement.classList.add("intro"); sessionStorage.setItem("wyaf-open", "1");
  }
} catch { /* storage is closed: show the finished map */ }
