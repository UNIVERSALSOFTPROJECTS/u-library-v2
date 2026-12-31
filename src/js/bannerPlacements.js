// Verticales que montan el carrusel BO en los frontends (showVerticalBanners).
// Sincronizado con ADMIN-MARKETING/src/js/constants.js (bannerVerticals).
export const BANNER_PLACEMENT_PAGES = Object.freeze([
  "slot",
  "slotlive",
  "crash",
  "scratch",
  "virtual",
]);

export const BANNER_PLACEMENT_SET = new Set(BANNER_PLACEMENT_PAGES);

// Páginas canónicas de los frontends (coinciden con `active_view` en App.svelte).
// Sincronizado con ADMIN-MARKETING/src/js/events.js (events).
export const BANNER_PAGES = Object.freeze([
  { value: "home", label: "Home" },
  { value: "slot", label: "Slot" },
  { value: "slotlive", label: "Slot Live" },
  { value: "crash", label: "Crash" },
  { value: "scratch", label: "Scratch" },
  { value: "virtual", label: "Virtual" },
  { value: "jackpots", label: "Jackpots" },
  { value: "horses", label: "Hípicas" },
  { value: "esports", label: "E-Sports" },
  { value: "sportbook", label: "Sportbook" },
  { value: "sportbooklive", label: "Sportbook Live" },
  { value: "providers", label: "Proveedores" },
  { value: "search", label: "Búsqueda" },
]);

const PAGE_ALIASES = Object.freeze({
  home: "home",
  homepage: "home",
  inicio: "home",
  slot: "slot",
  slots: "slot",
  casino: "slot",
  slotlive: "slotlive",
  slot_live: "slotlive",
  "slot-live": "slotlive",
  live: "slotlive",
  crash: "crash",
  crashgame: "crash",
  crashgames: "crash",
  crash_games: "crash",
  scratch: "scratch",
  scratchgame: "scratch",
  scratchgames: "scratch",
  raspa: "scratch",
  raspaygana: "scratch",
  virtual: "virtual",
  virtualgame: "virtual",
  virtualgames: "virtual",
  virtual_games: "virtual",
  virtuales: "virtual",
  jackpots: "jackpots",
  jackpot: "jackpots",
  horses: "horses",
  hipica: "horses",
  hipicas: "horses",
  esports: "esports",
  esport: "esports",
  sportbook: "sportbook",
  sportsbook: "sportbook",
  sportbooklive: "sportbooklive",
  sportbook_live: "sportbooklive",
  sportbooklive_bets: "sportbooklive",
  providers: "providers",
  proveedores: "providers",
  search: "search",
  busqueda: "search",
});

/**
 * Normaliza una página/categoría a su nombre canónico (minúsculas, sin guiones bajos).
 * Devuelve null si no hay valor; páginas nuevas no listadas se devuelven en minúsculas
 * para no requerir un despliegue de la librería al añadir un vertical.
 */
export function normalizeBannerPage(value) {
  if (value === null || value === undefined) return null;
  const raw = String(value).trim().toLowerCase().replace(/\s+/g, "");
  if (!raw) return null;
  return PAGE_ALIASES[raw] || raw.replace(/[\s_-]+/g, "");
}
