// Finds UI mistakes that only show once the page is rendered.
// Run the whole file in the browser console, or through a browser tool. It returns a list and changes nothing.
(() => {
  const out = [];
  const add = (issue, el, detail = "") => {
    const id = el.id ? `#${el.id}` : el.classList?.[0] ? `.${el.classList[0]}` : "";
    out.push(`${issue}: <${el.localName}${id}> ${(el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)} ${detail}`.trim());
  };
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getClientRects().length > 0;
  const hiddenLabel = (el) => { const r = el.getBoundingClientRect(); return r.width <= 1 || r.height <= 1; };

  // Any CSS color to [r, g, b, a] through a canvas
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, under) => top.slice(0, 3).map((c, i) => c * top[3] + under[i] * (1 - top[3]));
  const background = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const style = getComputedStyle(e);
      if (style.backgroundImage !== "none") return null; // cannot be judged from colors alone
      const color = rgba(style.backgroundColor);
      layers.push(color);
      if (color[3] === 1) break;
    }
    return layers.reverse().reduce((under, top) => over(top, under), [255, 255, 255]);
  };
  const light = (rgb) => {
    const [r, g, b] = rgb.map((c) => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const sizes = new Set();
  for (const el of document.body.querySelectorAll("*")) {
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if (!hasText || !visible(el) || hiddenLabel(el) || el.closest("svg, script, style, :disabled, [aria-disabled=true]")) continue;
    const style = getComputedStyle(el);
    const px = parseFloat(style.fontSize);
    sizes.add(px);
    if (px < 12) add("Text under 12px", el, `${px}px`);
    const under = background(el);
    if (!under) continue;
    const a = light(over(rgba(style.color), under));
    const b = light(under);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const large = px >= 24 || (px >= 18.66 && style.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) add("Low contrast", el, `${ratio.toFixed(2)}:1`);
  }
  if (sizes.size > 7) out.push(`Too many font sizes: ${[...sizes].sort((a, b) => a - b).join(", ")}`);

  const root = document.documentElement;
  if (root.scrollWidth > root.clientWidth + 1) {
    out.push(`Page scrolls sideways: ${root.scrollWidth}px content in ${root.clientWidth}px`);
  }
  for (const el of document.querySelectorAll("button, a[href], input, select, textarea, [role=button]")) {
    if (!visible(el)) continue;
    const box = (el.matches("input[type=radio], input[type=checkbox]") && el.closest("label") || el).getBoundingClientRect();
    const inText = el.matches("a") && getComputedStyle(el).display === "inline";
    if (!inText && (box.width < 24 || box.height < 24)) add("Target under 24px", el, `${Math.round(box.width)}x${Math.round(box.height)}`);
    if (el.matches("input:not([type=hidden], [type=submit], [type=button]), select, textarea")) {
      if (!el.labels?.length && !el.ariaLabel && !el.getAttribute("aria-labelledby")) add("Field without a label", el, el.name);
    } else if (!el.textContent.trim() && !el.ariaLabel && !el.getAttribute("aria-labelledby") && !el.title && !el.querySelector("img[alt]:not([alt=''])")) {
      add("Control without a name", el);
    }
  }
  // A closed dialog or an invisible overlay can lie on top and swallow every click
  if (!document.querySelector("dialog:modal")) {
    for (const el of document.querySelectorAll("a[href], button, select, input, textarea")) {
      const box = el.getBoundingClientRect();
      const x = box.left + box.width / 2, y = box.top + box.height / 2;
      if (!visible(el) || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      const top = document.elementFromPoint(x, y);
      if (!top || el.contains(top) || top.contains(el) || el.labels?.length) continue;
      let faint = false;
      for (let n = top; n; n = n.parentElement) if (Number(getComputedStyle(n).opacity) < 0.05) faint = true;
      if (faint) add("Cannot be clicked", el, `(under an invisible <${top.localName}${top.id && "#" + top.id}>)`);
    }
  }
  // A page with a big headline is a public page: its first screen needs something to look at
  const h1 = document.querySelector("h1");
  if (h1 && innerWidth >= 900 && parseFloat(getComputedStyle(h1).fontSize) >= 36) {
    const share = [...document.querySelectorAll("img, svg, video, canvas, picture, [data-visual]")].filter(visible).map((el) => {
      const box = el.getBoundingClientRect();
      const width = Math.min(box.right, innerWidth) - Math.max(box.left, 0);
      const top = box.top + scrollY;
      const height = Math.min(top + box.height, innerHeight) - Math.max(top, 0);
      return width > 0 && height > 0 ? (width * height) / (innerWidth * innerHeight) : 0;
    });
    if (Math.max(0, ...share) < 0.08) out.push("First screen has no focal visual: add a photo, the product, or a drawing of the subject");
  }
  for (const img of document.images) if (img.complete && !img.naturalWidth) add("Broken image", img, img.src);
  if (document.querySelectorAll("h1").length !== 1) out.push(`Expected one h1, found ${document.querySelectorAll("h1").length}`);
  return out.length ? out : ["No problems found"];
})();
