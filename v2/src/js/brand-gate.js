/* Brand portal assets page. Runs in <head> before the page paints: if the
   partner already accepted the asset terms in this browser session, mark
   <html> so the agreement gate is hidden from the first frame (no flash). */
try {
  if (sessionStorage.getItem("levelz_agreed")) document.documentElement.dataset.agreed = "1";
} catch (e) {
  /* storage blocked: the gate simply shows */
}
