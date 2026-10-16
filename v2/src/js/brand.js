/* Brand portal (/brand/): toast, copy-to-clipboard swatches, banner
   background size switcher, sticky section nav (offset + scroll-spy) and the
   asset usage agreement gate. */

/* ---- Toast (also the screen-reader status message) ---- */
const toastEl = document.querySelector("[data-toast]");
let toastTimer;
const toast = (msg) => {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.dataset.on = "1";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.dataset.on = "0"; }, 2200);
};

/* ---- Swatches: select to copy the hex (or gradient CSS) ---- */
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const value = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      toast(`COPIED ${value.startsWith("#") ? value.toUpperCase() : "GRADIENT CSS"}`);
    } catch (e) {
      toast(`COULDN'T COPY · ${value}`);
    }
  });
});

/* ---- Banner backgrounds: pick a size, previews and links follow ---- */
const seg = document.querySelector("[data-formats]");
const bgs = document.querySelector("[data-bgs]");
if (seg && bgs) {
  seg.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const { w, h } = b.dataset;
    seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    bgs.style.setProperty("--w", w);
    bgs.style.setProperty("--h", h);
    bgs.classList.toggle("bp-grid--wide", Number(w) > Number(h));
    bgs.querySelectorAll("[data-bg-id]").forEach((card) => {
      const name = `levelz-background-${card.dataset.bgId}-${w}x${h}`;
      card.querySelector("[data-size]").textContent = `${w} × ${h}`;
      card.querySelectorAll("a[download]").forEach((a) => {
        const ext = a.href.split(".").pop();
        a.href = `/brand/pack/backgrounds/${w}x${h}/${name}.${ext}`;
      });
    });
    toast(`${w} × ${h}`);
  });
}

/* ---- Sticky section nav: sit just under the site header, highlight the
   section in view ---- */
const hud = document.querySelector(".hud");
const setOffset = () => {
  const h = hud && getComputedStyle(hud).position === "sticky" ? hud.offsetHeight : 0;
  document.documentElement.style.setProperty("--bp-stick", `${h}px`);
};
setOffset();
window.addEventListener("resize", setOffset);
if (hud && "ResizeObserver" in window) new ResizeObserver(setOffset).observe(hud);

const jump = [...document.querySelectorAll(".bp-jump a")];
if (jump.length && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = en.target.getAttribute("aria-labelledby");
      jump.forEach((a) => {
        if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("section.bp-grp[aria-labelledby]").forEach((s) => io.observe(s));
}

/* ---- Asset usage agreement gate (assets page only) ----
   Accepting is remembered for this browser session (sessionStorage), the same
   as the old portal. While the gate is open, everything behind it is inert so
   keyboard and screen-reader users stay inside the dialog. */
const gate = document.getElementById("assetGate");
if (gate) {
  const box = gate.querySelector(".gate-box");
  const check = document.getElementById("agreeCheck");
  const accept = document.getElementById("agreeBtn");

  const agreed = () => {
    try { return !!sessionStorage.getItem("levelz_agreed"); } catch (e) { return false; }
  };

  /* Mark every sibling of the gate and of each of its ancestors as inert. */
  const setBackground = (inert) => {
    for (let el = gate; el && el.parentElement && el !== document.body; el = el.parentElement) {
      for (const sib of el.parentElement.children) {
        if (sib !== el && sib.tagName !== "SCRIPT") sib.inert = inert;
      }
    }
  };

  if (agreed()) {
    gate.classList.add("hidden");
  } else {
    setBackground(true);
    box.tabIndex = -1;
    box.focus();
    check.addEventListener("change", () => { accept.disabled = !check.checked; });
    accept.addEventListener("click", () => {
      try { sessionStorage.setItem("levelz_agreed", "1"); } catch (e) { /* still let them in */ }
      gate.classList.add("hidden");
      setBackground(false);
      document.getElementById("main")?.focus();
    });
  }
}
