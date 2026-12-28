import moment from "moment";
import { normalizeBanners } from "./bannersNormalizer";

/** Compatibilidad: una fecha vacía o inválida no descarta el banner. */
export function shouldShowBanner(banner) {
  if (!banner) return false;
  const currentTime = moment();
  if (banner.startTime) {
    const startTime = moment(banner.startTime);
    if (startTime.isValid() && currentTime.isBefore(startTime)) return false;
  }
  if (banner.endTime) {
    const endTime = moment(banner.endTime);
    if (endTime.isValid() && currentTime.isAfter(endTime)) return false;
  }
  return true;
}

/**
 * Intervalos alineados con los slides renderizados (normalizeBanners).
 * Devuelve un array de ms indexado igual que `banners` en BannersBO.
 */
export function calculateIntervals(carrusels, options = {}) {
  return normalizeBanners(carrusels, options).map((slide) => slide.intervalMs);
}

/**
 * Autoplay con un único timer rastreado, usando el intervalo del slide activo.
 * Devuelve una función de limpieza para invocar en onDestroy.
 */
export function startAutoplay(index, swiperInstances, intervals) {
  const swiperElement = Array.isArray(swiperInstances)
    ? swiperInstances[index]
    : swiperInstances;
  const timers = Array.isArray(intervals) ? intervals : [];
  if (!swiperElement || timers.length < 2) return () => {};

  let timer = null;
  let stopped = false;
  let initAttempts = 0;

  const step = () => {
    if (stopped) return;
    const swiper = swiperElement.swiper;
    if (!swiper || swiper.destroyed) {
      // <swiper-container> inicializa su instancia de forma asíncrona.
      if (++initAttempts <= 30) timer = setTimeout(step, 100);
      return;
    }
    const delay = Number(timers[swiper.realIndex ?? 0]) || 10000;
    timer = setTimeout(() => {
      if (stopped) return;
      swiper.slideNext();
      step();
    }, delay);
  };

  step();
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}
