import { writable, get } from "svelte/store";
import ServerConnection from "../server.js";
import { normalizeBanners } from "../bannersNormalizer.js";

const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map(); // tenantKey -> { promise, response, error, fetchedAt }
const state = writable({ byKey: {} });

/** Sólo lectura: el estado se actualiza exclusivamente desde este módulo. */
export const bannersState = { subscribe: state.subscribe };

export function getBannersCacheKey(conf) {
  if (!conf) return "default";
  return [
    conf.API_KS || conf.API || "",
    conf.SITE_ID || "",
    conf.CLIENT_CODE || "",
    conf["x-tenant"] || "",
  ].join("|");
}

function patchState(key, patch) {
  state.update((current) => ({
    byKey: {
      ...current.byKey,
      [key]: { ...current.byKey[key], ...patch },
    },
  }));
}

/**
 * Una única petición GET /banners por cliente/sesión.
 * - Dedup de peticiones en vuelo.
 * - Caché TTL/SWR: devuelve la respuesta cacheada al instante y refresca en segundo plano.
 * - Aislada por tenant para no mezclar banners entre marcas blancas.
 */
export function loadBanners(conf, { force = false } = {}) {
  if (!conf) return Promise.resolve(null);

  const key = getBannersCacheKey(conf);
  const now = Date.now();
  let entry = cache.get(key);

  if (entry?.promise && !force) return entry.promise;
  if (entry && !force && entry.fetchedAt > 0 && now - entry.fetchedAt < CACHE_TTL_MS) {
    return Promise.resolve(entry.response);
  }

  if (!entry) {
    entry = { promise: null, response: null, error: null, fetchedAt: 0 };
    cache.set(key, entry);
  }

  patchState(key, { loading: true, error: null });

  const promise = ServerConnection.banners
    .getBanners(conf, { force })
    .then((response) => {
      entry.response = response;
      entry.error = null;
      entry.fetchedAt = Date.now();
      entry.promise = null;
      patchState(key, { response, loading: false, error: null, fetchedAt: entry.fetchedAt });
      return response;
    })
    .catch((error) => {
      entry.promise = null;
      entry.error = error;
      entry.fetchedAt = 0; // permite reintentar en la siguiente navegación
      patchState(key, { loading: false, error });
      console.error("[BannersBO] Error cargando banners", error);
      return entry.response; // mantiene la última respuesta válida (SWR)
    });

  entry.promise = promise;
  return promise;
}

/** Fuerza una recarga tras publicar cambios en ADMIN_MARKETING. */
export function refreshBanners(conf) {
  return loadBanners(conf, { force: true });
}

export function clearBannersCache(key) {
  if (key) {
    cache.delete(key);
    state.update((current) => {
      const byKey = { ...current.byKey };
      delete byKey[key];
      return { byKey };
    });
    return;
  }
  cache.clear();
  state.set({ byKey: {} });
}

export function getCachedBannersResponse(conf) {
  return get(state).byKey[getBannersCacheKey(conf)]?.response ?? null;
}

/** Selector en memoria: no realiza ninguna petición al cambiar de página/sección/dispositivo. */
export function selectBannersFor(options) {
  return normalizeBanners(getCachedBannersResponse(options?.conf), options);
}

export { normalizeBanners } from "../bannersNormalizer.js";
