// Helpers for the few movements CSS cannot do alone. No dependencies.

export const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Play the exit of a .m-item, then remove it from the page. */
export async function leave(el) {
  el.dataset.leaving = "";
  await Promise.allSettled(el.getAnimations().map((a) => a.finished));
  el.remove();
}

/**
 * Let children glide to their new places after a sort, filter, or removal.
 * `update` changes the DOM and must do so synchronously (in React, wrap the
 * state change in flushSync). Children must keep their identity (stable keys).
 */
export function glide(container, update) {
  const before = new Map([...container.children].map((el) => [el, el.getBoundingClientRect()]));
  update();
  if (reducedMotion()) return;
  for (const el of container.children) {
    const now = el.getBoundingClientRect();
    const old = before.get(el);
    // An element that was hidden or absent has no old place: it fades in instead
    if (!old || (!old.width && !old.height)) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease" });
      continue;
    }
    const x = old.left - now.left;
    const y = old.top - now.top;
    if (!x && !y) continue;
    el.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], {
      duration: 320,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
  }
}

/** Replace short text in place: "Copy" to "Copied", a status, a count. */
export function swapText(el, text) {
  if (el.textContent === text) return;
  el.textContent = text;
  if (reducedMotion()) return;
  el.animate(
    [{ opacity: 0, translate: "0 4px", filter: "blur(2px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }],
    { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  );
}
