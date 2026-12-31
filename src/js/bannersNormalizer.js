import { BANNER_PLACEMENT_SET, normalizeBannerPage } from "./bannerPlacements.js";

const MIN_INTERVAL_SEC = 1;
const MAX_INTERVAL_SEC = 60;
const DEFAULT_INTERVAL_SEC = 10;

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  const parsed = new Date(String(value).trim());
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/** Respeta fecha solo de inicio, solo de fin, ambas o ninguna (fecha inválida = sin límite). */
export function isWithinWindow(startTime, endTime, now = Date.now()) {
  const current = parseDate(now)?.getTime() ?? Date.now();
  const start = parseDate(startTime);
  const end = parseDate(endTime);
  if (start && current < start.getTime()) return false;
  if (end && current > end.getTime()) return false;
  return true;
}

/**
 * Parsea los valores de ADMIN-MARKETING/src/js/events.js sin lanzar excepciones.
 * `target` se normaliza para comparar ubicaciones; `rawTarget` conserva el texto
 * original para despachar onCategoryChange exactamente como antes.
 */
export function parseEventClick(eventClick) {
  const none = { type: "none", target: null, rawTarget: null };
  if (typeof eventClick !== "string") return none;
  const value = eventClick.trim();
  if (!value) return none;

  const categoryMatch = value.match(
    /^onCategoryChange\s*\(\s*(['"])(.*?)\1\s*\)\s*;?$/i,
  );
  if (categoryMatch) {
    return {
      type: "category",
      target: normalizeBannerPage(categoryMatch[2]),
      rawTarget: categoryMatch[2],
    };
  }

  switch (value.toLowerCase()) {
    case "openexternalurl":
      return { type: "externalUrl", target: null, rawTarget: null };
    case "openbrand":
      return { type: "brand", target: null, rawTarget: null };
    case "opengame":
      return { type: "game", target: null, rawTarget: null };
    case "none":
      return none;
    default:
      return none;
  }
}

/**
 * Vertical donde debe mostrarse el banner adicionalmente a Home.
 * - onCategoryChange('<vertical>'): su propio destino.
 * - openExternalUrl / openBrand: la vertical elegida en `customCategory`.
 * - none / openGame / destinos fuera de las 5 verticales: solo Home.
 */
function resolvePlacementPage(action, customCategory) {
  const page =
    action.type === "category"
      ? action.target
      : action.type === "brand" || action.type === "externalUrl"
        ? normalizeBannerPage(customCategory)
        : null;
  return BANNER_PLACEMENT_SET.has(page) ? page : null;
}

function isActiveStatus(value) {
  // null/undefined se considera activo para no ocultar datos legacy sin status;
  // un 0 explícito desactiva el carrusel o el item.
  return value === null || value === undefined || Number(value) === 1;
}

function matchesValue(expected, actual) {
  if (!expected) return true;
  if (!actual) return true; // carrusel sin restricción explícita aplica a todos
  return String(expected).trim().toLowerCase() === String(actual).trim().toLowerCase();
}

/**
 * Devuelve una única lista de slides válidos para una página.
 *
 * Regla de ubicación acordada:
 * - `home` muestra TODOS los banners válidos, cualquiera sea su `eventClick`.
 * - Cada vertical BO (slot, slotlive, crash, scratch, virtual) muestra los banners
 *   con `onCategoryChange('<esa página>')` y los de `openExternalUrl` / `openBrand`
 *   cuya `customCategory` apunte a esa vertical.
 * - Las acciones sin vertical asignada (none, openGame, openExternalUrl sin
 *   categoría) solo aparecen en Home.
 *
 * Al filtrar carruseles/items desactivos, expirados o sin imagen ANTES de renderizar,
 * los índices del DOM y los intervalos de autoplay quedan siempre alineados.
 */
export function normalizeBanners(
  response,
  { page = "home", section = "top_full", device = "", language = "", now = Date.now() } = {},
) {
  const carousels = Array.isArray(response)
    ? response
    : Array.isArray(response?.data)
      ? response.data
      : [];
  const targetPage = normalizeBannerPage(page);
  const isHome = targetPage === "home";

  return carousels
    .filter((carousel) =>
      carousel &&
      isActiveStatus(carousel.status) &&
      isWithinWindow(carousel.startTime, carousel.endTime, now) &&
      (!section ||
        !carousel.section ||
        String(carousel.section).trim().toLowerCase() === String(section).trim().toLowerCase()) &&
      matchesValue(device, carousel.device) &&
      matchesValue(language, carousel.language),
    )
    .flatMap((carousel) =>
      (Array.isArray(carousel.items) ? carousel.items : [])
        .filter((item) =>
          item &&
          isActiveStatus(item.status) &&
          isWithinWindow(item.startTime, item.endTime, now) &&
          typeof item.imgUrl === "string" &&
          item.imgUrl.trim() !== "",
        )
        .map((item, index) => {
          const action = parseEventClick(item.eventClick);
          return {
            ...item,
            action,
            placementPage: resolvePlacementPage(action, item.customCategory),
            carouselSection: carousel.section,
            carouselTitle: carousel.title,
            _order: (Number(item.orderView) || 0) || (index + 1),
          };
        })
        .filter((slide) => isHome || slide.placementPage === targetPage),
    )
    .map((slide) => {
      const seconds = Number(slide.timeInterval);
      const clamped = Number.isFinite(seconds) && seconds > 0
        ? Math.min(Math.max(seconds, MIN_INTERVAL_SEC), MAX_INTERVAL_SEC)
        : DEFAULT_INTERVAL_SEC;
      return {
        ...slide,
        src: slide.imgUrl,
        intervalMs: clamped * 1000,
      };
    })
    .sort((a, b) => a._order - b._order);
}

/** Compone la URL final del asset sin producir nunca `undefined/...`. */
export function buildSlideSrc(imgUrl, assetsBanners = "") {
  if (typeof imgUrl !== "string" || !imgUrl.trim()) return "";
  const path = imgUrl.trim();
  if (/^(https?:|data:|\/\/)/i.test(path)) return path;
  const base = typeof assetsBanners === "string" ? assetsBanners.trim().replace(/\/+$/, "") : "";
  if (!base) return path.startsWith("/") ? path : `/${path}`;
  return `${base}/${path.replace(/^\/+/, "")}`;
}

export function isVideoSrc(src) {
  return typeof src === "string" && /\.(mp4|webm)(\?.*)?$/i.test(src);
}
