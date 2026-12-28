// The gallery reads the released catalogue from jsDelivr, so every address it gives works; from a local copy, the files next to it.
const CDN = "https://cdn.jsdelivr.net/gh/juju35/vehicle-images@1/";
const BASE = ["localhost", "127.0.0.1"].includes(location.hostname) ? "../" : CDN;
const ASK = "https://github.com/juju35/vehicle-images/issues/new?template=model_request.yml";
const PAGE = 30;
// The order of the logos in brands.webp; "" where there is none
const LOGOS = ["", "Audi", "BMW", "Bentley", "CUPRA", "Chrysler", "Citroën", "DS", "Dacia", "", "Fiat", "Ford", "", "Hyundai", "Jeep", "Kia", "", "MG", "MINI", "Maserati", "Mazda", "Mercedes-Benz", "Nissan", "Opel", "Peugeot", "Polestar", "Porsche", "Ram", "Renault", "SEAT", "smart", "Subaru", "Tesla", "Toyota", "Vauxhall", "Volkswagen", "Volvo", "Škoda"];
// The lights and shades of a drawing, as tones of its paint: a × channel + b (README, "Changing the colour")
const TONES = [[1, 0], [0.98, 5.1], [0.93, 17.85], [0.89, 0], [0.75, 63.75], [0.7, 76.5], [0.64, 0], [0.53, 119.85], [0.51, 0]];

const $ = (id) => document.getElementById(id);
const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const plural = (n, word) => `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;
const make = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};

let cars = [];
let car = null;
let hex = "";
let brand = "";
let shown = PAGE;
const drawings = new Map();

const tone = (paint, [a, b]) =>
  "#" + [0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(a * parseInt(paint.slice(i, i + 2), 16) + b))).toString(16).padStart(2, "0")).join("");

export function repaint(svg, to) {
  const from = /data-paint="([0-9a-f]{6})"/.exec(svg)?.[1];
  if (!from || from === to) return svg;
  const own = /data-tones="([^"]*)"/.exec(svg)?.[1];
  const tones = own ? own.split(" ").map((pair) => pair.split(",").map(Number)) : TONES;
  const map = new Map(tones.map((t) => [tone(from, t), tone(to, t)]));
  return svg.replace(/#[0-9a-f]{6}\b/g, (c) => map.get(c) ?? c).replace(`data-paint="${from}"`, `data-paint="${to}"`);
}

function drawing(id) {
  if (!drawings.has(id)) {
    const file = fetch(`${BASE}cars/${id}.svg`).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))));
    file.catch(() => drawings.delete(id));
    drawings.set(id, file);
  }
  return drawings.get(id);
}

const matches = () => {
  const q = fold($("q").value);
  return cars.filter((c) => (q ? c.key.includes(q) : !brand || c.brand === brand));
};

async function drawCar() {
  const img = $("car");
  const [c, h] = [car, hex];
  try {
    const url = URL.createObjectURL(new Blob([repaint(await drawing(c.id), h)], { type: "image/svg+xml" }));
    if (c !== car || h !== hex) return URL.revokeObjectURL(url);
    if (img.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
    img.src = url;
    img.alt = `${c.brand} ${c.model}, ${$("paint").textContent}`;
    img.hidden = $("detail").hidden;
  } catch {
    if (c === car) img.hidden = true;
  }
}

function showDetail() {
  $("title").textContent = `${car.brand} ${car.model}`;
  const name = car.colors.find(([, h]) => h === hex)?.[0] ?? "Your own colour";
  $("paint").textContent = `${name}, #${hex.toUpperCase()}`;
  $("custom").value = `#${hex}`;
  const own = hex === car.paint;
  $("yaml").textContent = `type: custom:vehicle-card\ncar: ${car.id}${own ? "" : `\npaint: "#${hex}"`}`;
  // The address is that of the drawing in its own paint: another one is painted on this page only
  $("copy-url").hidden = !own;
  if ($("paints").dataset.car !== car.id) {
    $("paints").dataset.car = car.id;
    $("paints").replaceChildren(...car.colors.map(([title, h]) => {
      const b = make("button", { type: "button", title, ariaLabel: title, onclick: () => choose(car, h) });
      b.dataset.hex = h;
      b.style.setProperty("--c", `#${h}`);
      return b;
    }));
  }
  for (const b of $("paints").children) b.setAttribute("aria-pressed", b.dataset.hex === hex);
}

function choose(next, paint = next.paint) {
  car = next;
  hex = paint;
  showDetail();
  drawCar();
  for (const b of $("grid").children) b.setAttribute("aria-pressed", b.dataset.id === car.id);
  history.replaceState(null, "", `#${car.id}${hex === car.paint ? "" : `/${hex}`}`);
}

function tile(c) {
  const b = make("button", { type: "button", onclick: () => {
    choose(c);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  } },
    make("img", { alt: "", loading: "lazy", decoding: "async", width: 196, height: 95, src: `${BASE}cars/${c.id}.svg` }),
    make("b", { textContent: c.model }),
    make("span", { textContent: `${c.brand}, ${plural(c.colors.length, "paint")}` }));
  b.dataset.id = c.id;
  b.setAttribute("aria-pressed", c === car);
  return b;
}

function showCars() {
  const found = matches();
  const none = found.length === 0;
  const list = none ? cars : found;
  const q = $("q").value.trim();
  $("missing").hidden = !none;
  $("detail").hidden = none;
  $("car").hidden = none || !$("car").src;
  if (none) {
    $("missing-name").textContent = `No “${q}” here yet`;
    $("ask").href = `${ASK}&model=${encodeURIComponent(q)}`;
  }
  $("count").textContent = none ? `The ${plural(cars.length, "car")} already drawn` : plural(found.length, "car") + (!fold(q) && brand ? ` from ${brand}` : "");
  // Tiles already there stay: only what changes is added or removed, and no drawing is loaded twice
  const old = new Map([...$("grid").children].map((b) => [b.dataset.id, b]));
  $("grid").replaceChildren(...list.slice(0, shown).map((c) => old.get(c.id) ?? tile(c)));
  for (const b of $("grid").children) b.setAttribute("aria-pressed", !none && b.dataset.id === car.id);
  $("more").hidden = list.length <= shown;
  for (const b of $("brands").children) b.setAttribute("aria-pressed", !fold(q) && b.dataset.brand === brand);
  return found;
}

function pickBrand(name) {
  brand = name;
  shown = PAGE;
  $("q").value = "";
  if (name && car.brand !== name) choose(cars.find((c) => c.brand === name));
  showCars();
}

// What a button did, in its place for a moment
function say(button, text) {
  const label = (button.dataset.label ??= button.textContent);
  button.textContent = text;
  clearTimeout(button.timer);
  button.timer = setTimeout(() => { button.textContent = label; }, 1600);
}

async function copy(button, text) {
  try {
    await navigator.clipboard.writeText(text);
    say(button, "Copied");
  } catch {
    say(button, "Copy refused");
  }
}

function fromHash() {
  const [, id, paint] = /^#([a-z0-9-]+)(?:\/([0-9a-f]{6}))?$/.exec(location.hash) ?? [];
  const c = cars.find((x) => x.id === id);
  return c && [c, paint ?? c.paint];
}

async function start() {
  try {
    const answer = await fetch(`${BASE}cars.json`);
    if (!answer.ok) throw new Error(answer.status);
    cars = (await answer.json()).cars;
  } catch {
    $("count").textContent = "The cars could not be loaded. Check your connection and reload the page.";
    return;
  }
  const order = new Intl.Collator("en", { numeric: true });
  cars.sort((a, b) => order.compare(a.brand, b.brand) || order.compare(a.model, b.model));
  for (const c of cars) c.key = fold(c.brand + c.model);
  const brands = [...new Set(cars.map((c) => c.brand))];
  const paints = cars.reduce((n, c) => n + c.colors.length, 0);
  $("lead").textContent = `${plural(cars.length, "car")} and ${plural(paints, "factory paint")}, drawn for Home Assistant dashboards.`;
  $("brands").replaceChildren(...["", ...brands].map((name) => {
    const b = make("button", { type: "button", onclick: () => pickBrand(name) });
    b.dataset.brand = name;
    const n = name ? LOGOS.indexOf(name) : -1;
    if (n >= 0) {
      const logo = make("i");
      logo.style.setProperty("--n", n);
      b.append(logo);
    }
    b.append(name || "All brands");
    return b;
  }));
  choose(...(fromHash() ?? [cars.find((c) => c.id === "renault-espace") ?? cars[0]]));
  $("detail").hidden = false;
  showCars();

  $("q").addEventListener("input", () => {
    brand = "";
    shown = PAGE;
    const found = matches();
    if (fold($("q").value) && found.length && !found.includes(car)) choose(found[0]);
    showCars();
  });
  $("more").addEventListener("click", () => { shown += PAGE; showCars(); });
  $("custom").addEventListener("input", (e) => choose(car, e.target.value.slice(1)));
  $("copy-yaml").addEventListener("click", (e) => copy(e.currentTarget, $("yaml").textContent));
  $("copy-url").addEventListener("click", (e) => copy(e.currentTarget, `${CDN}cars/${car.id}.svg`));
  $("save").addEventListener("click", async (e) => {
    const [button, c, h] = [e.currentTarget, car, hex];
    const svg = await drawing(c.id).catch(() => null);
    if (!svg) return say(button, "Download failed");
    const url = URL.createObjectURL(new Blob([repaint(svg, h)], { type: "image/svg+xml" }));
    make("a", { href: url, download: `${c.id}${h === c.paint ? "" : `-${h}`}.svg` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  });
  addEventListener("hashchange", () => { const to = fromHash(); if (to) { choose(...to); showCars(); } });
}

start();
