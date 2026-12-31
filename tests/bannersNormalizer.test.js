import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeBannerPage } from "../src/js/bannerPlacements.js";
import {
  normalizeBanners,
  parseEventClick,
  isWithinWindow,
  buildSlideSrc,
  isVideoSrc,
} from "../src/js/bannersNormalizer.js";

const NOW = new Date("2026-01-15T12:00:00");

function item(overrides = {}) {
  return {
    imgUrl: "Latinsport21/banner.png",
    title: "Banner",
    status: 1,
    timeInterval: 5,
    orderView: 1,
    eventClick: "onCategoryChange('home')",
    startTime: "",
    endTime: "",
    ...overrides,
  };
}

function carousel(overrides = {}) {
  return {
    title: "Carrusel",
    status: 1,
    section: "top_full",
    device: "Desktop",
    language: "ES",
    category: "Home",
    items: [item()],
    startTime: "",
    endTime: "",
    ...overrides,
  };
}

test("normalizeBannerPage resuelve alias canónicos y desconocidos", () => {
  assert.equal(normalizeBannerPage("Home"), "home");
  assert.equal(normalizeBannerPage("slot_live"), "slotlive");
  assert.equal(normalizeBannerPage(" SLOT-LIVE "), "slotlive");
  assert.equal(normalizeBannerPage("crashgame"), "crash");
  assert.equal(normalizeBannerPage("Crash Games"), "crash");
  assert.equal(normalizeBannerPage("scratchgame"), "scratch");
  assert.equal(normalizeBannerPage("virtualgame"), "virtual");
  assert.equal(normalizeBannerPage("sportbook_live"), "sportbooklive");
  assert.equal(normalizeBannerPage("NuevoVertical"), "nuevovertical");
  assert.equal(normalizeBannerPage(""), null);
  assert.equal(normalizeBannerPage(null), null);
});

test("parseEventClick soporta todos los eventos y conserva rawTarget", () => {
  assert.deepEqual(parseEventClick("onCategoryChange('slot')"), {
    type: "category", target: "slot", rawTarget: "slot",
  });
  assert.deepEqual(parseEventClick('onCategoryChange("Home")'), {
    type: "category", target: "home", rawTarget: "Home",
  });
  assert.deepEqual(parseEventClick("onCategoryChange('slot_live')"), {
    type: "category", target: "slotlive", rawTarget: "slot_live",
  });
  assert.deepEqual(parseEventClick("onCategoryChange('crashgame')"), {
    type: "category", target: "crash", rawTarget: "crashgame",
  });
  assert.deepEqual(parseEventClick("onCategoryChange('crash_Aviatrix')"), {
    type: "category", target: "crashaviatrix", rawTarget: "crash_Aviatrix",
  });
  assert.deepEqual(parseEventClick("openExternalUrl"), {
    type: "externalUrl", target: null, rawTarget: null,
  });
  assert.deepEqual(parseEventClick("openBrand"), {
    type: "brand", target: null, rawTarget: null,
  });
  assert.deepEqual(parseEventClick("openGame"), {
    type: "game", target: null, rawTarget: null,
  });
  assert.deepEqual(parseEventClick("accion_invalida"), {
    type: "none", target: null, rawTarget: null,
  });
  assert.deepEqual(parseEventClick(null), {
    type: "none", target: null, rawTarget: null,
  });
});

test("isWithinWindow respeta inicio/fin parciales y fechas inválidas", () => {
  assert.equal(isWithinWindow("", "", NOW), true);
  assert.equal(isWithinWindow("2026-01-01T00:00", "", NOW), true);
  assert.equal(isWithinWindow("", "2026-02-01T00:00", NOW), true);
  assert.equal(isWithinWindow("2026-01-20T00:00", "", NOW), false);
  assert.equal(isWithinWindow("", "2026-01-10T00:00", NOW), false);
  assert.equal(isWithinWindow("fecha-invalida", "otra-invalida", NOW), true);
});

const tenItems = () => [
  item({ imgUrl: "home.png", orderView: 1, eventClick: "onCategoryChange('home')" }),
  item({ imgUrl: "slot1.png", orderView: 2, eventClick: "onCategoryChange('slot')" }),
  item({ imgUrl: "slot2.png", orderView: 3, eventClick: "onCategoryChange('slot')" }),
  item({ imgUrl: "slotlive.png", orderView: 4, eventClick: "onCategoryChange('slotlive')" }),
  item({ imgUrl: "crash.png", orderView: 5, eventClick: "onCategoryChange('crash')" }),
  item({ imgUrl: "scratch.png", orderView: 6, eventClick: "onCategoryChange('scratch')" }),
  item({ imgUrl: "virtual.png", orderView: 7, eventClick: "onCategoryChange('virtual')" }),
  item({ imgUrl: "external.png", orderView: 8, eventClick: "openExternalUrl" }),
  item({ imgUrl: "brand.png", orderView: 9, eventClick: "openBrand" }),
  item({ imgUrl: "game.png", orderView: 10, eventClick: "openGame" }),
];

test("Home muestra todos los banners válidos y cada vertical solo los de su eventClick", () => {
  const response = { data: [carousel({ items: tenItems() })] };
  const opts = { section: "top_full", device: "Desktop", now: NOW };

  const home = normalizeBanners(response, { ...opts, page: "home" });
  assert.equal(home.length, 10);
  assert.deepEqual(home.map((s) => s.imgUrl), [
    "home.png", "slot1.png", "slot2.png", "slotlive.png", "crash.png",
    "scratch.png", "virtual.png", "external.png", "brand.png", "game.png",
  ]);

  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "slot" }).map((s) => s.imgUrl),
    ["slot1.png", "slot2.png"],
  );
  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "slotlive" }).map((s) => s.imgUrl),
    ["slotlive.png"],
  );
  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "crash" }).map((s) => s.imgUrl),
    ["crash.png"],
  );
  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "scratch" }).map((s) => s.imgUrl),
    ["scratch.png"],
  );
  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "virtual" }).map((s) => s.imgUrl),
    ["virtual.png"],
  );
});

test("alias de eventClick y rawTarget: ubicación normalizada, clic con texto original", () => {
  const response = {
    data: [carousel({
      items: [
        item({ imgUrl: "a.png", eventClick: "onCategoryChange('crashgame')" }),
        item({ imgUrl: "b.png", eventClick: "onCategoryChange('slot_live')" }),
        item({ imgUrl: "c.png", eventClick: "onCategoryChange('crash_Aviatrix')" }),
      ],
    })],
  };
  const opts = { section: "top_full", device: "Desktop", now: NOW };

  assert.equal(normalizeBanners(response, { ...opts, page: "home" }).length, 3);
  const crash = normalizeBanners(response, { ...opts, page: "crash" });
  assert.equal(crash.length, 1);
  assert.equal(crash[0].action.target, "crash");
  assert.equal(crash[0].action.rawTarget, "crashgame");
  assert.equal(normalizeBanners(response, { ...opts, page: "slotlive" })[0].action.rawTarget, "slot_live");
  // Valores especiales que no son una vertical no se cuelan en `crash`, solo en Home.
  assert.deepEqual(crash.map((s) => s.imgUrl), ["a.png"]);
});

test("filtra carruseles/items desactivos sin romper los válidos ni los intervalos", () => {
  const response = {
    data: [
      carousel({
        status: 0,
        items: [item({ imgUrl: "inactivo.png", eventClick: "onCategoryChange('slot')" })],
      }),
      carousel({
        items: [
          item({ imgUrl: null, orderView: 1, eventClick: "onCategoryChange('slot')" }),
          item({ imgUrl: "desactivo.png", status: 0, orderView: 2, eventClick: "onCategoryChange('slot')" }),
          item({ imgUrl: "valido1.png", timeInterval: 7, orderView: 3, eventClick: "onCategoryChange('slot')" }),
          item({ imgUrl: "valido2.png", timeInterval: 12, orderView: 4, eventClick: "onCategoryChange('slot')" }),
        ],
      }),
    ],
  };
  const slides = normalizeBanners(response, { page: "slot", section: "top_full", device: "Desktop", now: NOW });
  assert.deepEqual(slides.map((s) => s.imgUrl), ["valido1.png", "valido2.png"]);
  assert.deepEqual(slides.map((s) => s.intervalMs), [7000, 12000]);
});

test("pages/category legacy del carrusel no gobiernan la ubicación", () => {
  const response = {
    data: [carousel({
      category: "Home",
      pages: ["slot"],
      items: [item({ eventClick: "onCategoryChange('crash')" })],
    })],
  };
  const opts = { section: "top_full", device: "Desktop", now: NOW };
  assert.equal(normalizeBanners(response, { ...opts, page: "slot" }).length, 0);
  assert.equal(normalizeBanners(response, { ...opts, page: "crash" }).length, 1);
  assert.equal(normalizeBanners(response, { ...opts, page: "home" }).length, 1);
});

test("respeta sección, dispositivo, idioma y ventana de fechas", () => {
  const response = {
    data: [
      carousel({
        device: "Mobile",
        language: "EN",
        items: [item({ eventClick: "onCategoryChange('slotlive')" })],
      }),
      carousel({
        startTime: "2026-01-01T00:00",
        endTime: "2026-01-31T23:59",
        items: [item({
          eventClick: "onCategoryChange('slot')",
          startTime: "2026-01-10T00:00",
          endTime: "2026-01-20T00:00",
        })],
      }),
    ],
  };
  assert.equal(normalizeBanners(response, { page: "slotlive", device: "Desktop", now: NOW }).length, 0);
  assert.equal(normalizeBanners(response, { page: "slotlive", device: "Mobile", language: "EN", now: NOW }).length, 1);
  assert.equal(normalizeBanners(response, { page: "slot", device: "Desktop", now: NOW }).length, 1);
  assert.equal(normalizeBanners(response, { page: "slot", device: "Desktop", now: "2026-03-01T00:00" }).length, 0);
  assert.equal(normalizeBanners(null, { page: "home" }).length, 0);
});

test("parseEventClick reconoce none explícito como acción sin redirección", () => {
  assert.deepEqual(parseEventClick("none"), {
    type: "none", target: null, rawTarget: null,
  });
});

test("openExternalUrl y openBrand se muestran en Home y en la vertical de customCategory", () => {
  const response = {
    data: [carousel({
      items: [
        item({ imgUrl: "url-slot.png", eventClick: "openExternalUrl", externalUrl: "https://example.com", customCategory: "slot" }),
        item({ imgUrl: "url-crash.png", eventClick: "openExternalUrl", externalUrl: "https://example.com", customCategory: "crash" }),
        item({ imgUrl: "url-home.png", eventClick: "openExternalUrl", externalUrl: "https://example.com", customCategory: "" }),
        item({ imgUrl: "brand-slot.png", eventClick: "openBrand", brandName: "Endorphina", customCategory: "slot" }),
        item({ imgUrl: "brand-slotlive.png", eventClick: "openBrand", brandName: "Swintt", customCategory: "slot_live" }),
        item({ imgUrl: "brand-horses.png", eventClick: "openBrand", brandName: "Test", customCategory: "horses" }),
        item({ imgUrl: "none.png", eventClick: "none" }),
        item({ imgUrl: "empty.png", eventClick: "" }),
      ],
    })],
  };
  const opts = { section: "top_full", device: "Desktop", now: NOW };

  assert.equal(normalizeBanners(response, { ...opts, page: "home" }).length, 8);
  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "slot" }).map((s) => s.imgUrl),
    ["url-slot.png", "brand-slot.png"],
  );
  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "slotlive" }).map((s) => s.imgUrl),
    ["brand-slotlive.png"],
  );
  assert.deepEqual(
    normalizeBanners(response, { ...opts, page: "crash" }).map((s) => s.imgUrl),
    ["url-crash.png"],
  );
  for (const page of ["scratch", "virtual", "horses", "sportbook"]) {
    assert.deepEqual(
      normalizeBanners(response, { ...opts, page }).map((s) => s.imgUrl),
      [],
    );
  }
});

test("buildSlideSrc nunca produce undefined/... y detecta videos", () => {
  assert.equal(buildSlideSrc("Latinsport21/a.png", "https://assets.test/"), "https://assets.test/Latinsport21/a.png");
  assert.equal(buildSlideSrc("/Latinsport21/a.png", "https://assets.test"), "https://assets.test/Latinsport21/a.png");
  assert.equal(buildSlideSrc("https://cdn.test/a.png", "https://assets.test"), "https://cdn.test/a.png");
  assert.equal(buildSlideSrc("Latinsport21/a.png"), "/Latinsport21/a.png");
  assert.equal(buildSlideSrc(null, "https://assets.test"), "");
  assert.equal(isVideoSrc("https://assets.test/a.mp4"), true);
  assert.equal(isVideoSrc("Latinsport21/a.webm?x=1"), true);
  assert.equal(isVideoSrc("Latinsport21/a.png"), false);
});
