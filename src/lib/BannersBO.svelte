<script>
  import { register } from "swiper/element/bundle";
  import { onMount, onDestroy, tick } from "svelte";
  import { startAutoplay } from "../js/constants";
  import { normalizeBannerPage } from "../js/bannerPlacements";
  import {
    normalizeBanners,
    buildSlideSrc,
    isVideoSrc,
  } from "../js/bannersNormalizer";
  import {
    bannersState,
    getBannersCacheKey,
    getCachedBannersResponse,
    loadBanners,
  } from "../js/stores/banners";

  export let onCategoryChange;
  export let onOpenProviders;
  export let onOpenGameById;
  export let currentCategory = "";
  export let page = "";
  export let active_view = "";
  export let section = "top_full";
  export let language = "";
  export let conf;
  export let assetsBanners;
  export let showEmpty = false;

  const MOBILE_BREAKPOINT = 1023;
  let isMobile = typeof window !== "undefined" && window.innerWidth <= MOBILE_BREAKPOINT;
  let swiperInstance = [];
  let failedSrcs = new Set();
  let stopAutoplay = null;
  let autoplayToken = 0;
  let loadedConf = null;

  $: cacheKey = getBannersCacheKey(conf);
  $: bannerEntry = $bannersState.byKey[cacheKey] || {};
  // Si el componente se monta después del fetch, reutiliza la respuesta cacheada al instante.
  $: response = bannerEntry.response ?? (conf ? getCachedBannersResponse(conf) : null);
  $: activePage = page || currentCategory || active_view || "home";
  $: resolvedAssets = assetsBanners ?? conf?.ASSETS?.client ?? conf?.ASSETS ?? "";

  $: slides = normalizeBanners(response, {
    page: activePage,
    section,
    device: isMobile ? "Mobile" : "Desktop",
    language: language || conf?.language || "",
  });

  $: displaySlides = slides
    .map((slide) => ({
      ...slide,
      displaySrc: buildSlideSrc(slide.imgUrl, resolvedAssets),
    }))
    .filter((slide) => slide.displaySrc && !failedSrcs.has(slide.displaySrc));

  // Un único fetch por tenant, sin importar cuántos verticales monten BannersBO.
  $: if (conf && conf !== loadedConf) {
    loadedConf = conf;
    loadBanners(conf);
  }

  function scheduleAutoplay(slidesToShow, swiperEl) {
    if (stopAutoplay) {
      stopAutoplay();
      stopAutoplay = null;
    }
    const token = ++autoplayToken;
    if (!slidesToShow.length || !swiperEl) return;
    tick().then(() => {
      if (token !== autoplayToken || !swiperInstance[0]) return;
      stopAutoplay = startAutoplay(
        0,
        swiperInstance,
        slidesToShow.map((slide) => slide.intervalMs),
      );
    });
  }

  // Depende tanto de los slides como de la instancia de Swiper para arrancar en el primer render.
  $: scheduleAutoplay(displaySlides, swiperInstance[0]);

  function markFailed(src) {
    if (!src || failedSrcs.has(src)) return;
    failedSrcs = new Set([...failedSrcs, src]);
  }

  const handleResize = () => {
    const nowMobile = window.innerWidth <= MOBILE_BREAKPOINT;
    if (nowMobile !== isMobile) isMobile = nowMobile;
  };

  function handleBannerClick(banner) {
    const action = banner.action || { type: "none", target: null };
    switch (action.type) {
      case "category": {
        // Se despacha el valor original del eventClick para no alterar redirecciones
        // especiales (p. ej. onCategoryChange('crash_Aviatrix')) que ya funcionaban.
        const destination = action.rawTarget || action.target;
        if (destination && typeof onCategoryChange === "function") {
          onCategoryChange(destination);
        }
        break;
      }
      case "externalUrl": {
        const url = String(banner.externalUrl || "").trim();
        if (/^https?:\/\//i.test(url)) {
          window.open(url, "_blank", "noopener,noreferrer");
        } else {
          console.warn("[BannersBO] URL externa inválida:", url);
        }
        break;
      }
      case "brand": {
        const brand = String(banner.brandName || "").trim();
        if (!brand) break;
        const view = normalizeBannerPage(banner.customCategory || action.target);
        if (typeof onOpenProviders === "function") {
          onOpenProviders({ code: brand, name: brand }, view || "");
        } else if (view && typeof onCategoryChange === "function") {
          onCategoryChange(view);
        }
        break;
      }
      case "game":
        // openGame queda pendiente de definición del contrato gameId -> game.
        if (typeof onOpenGameById === "function") {
          onOpenGameById(banner.gameId, banner);
        } else {
          console.warn("[BannersBO] openGame aún no configurado:", banner.gameId);
        }
        break;
      default:
        break;
    }
  }

  onMount(() => {
    register();
    window.addEventListener("resize", handleResize);
  });

  onDestroy(() => {
    autoplayToken++;
    if (stopAutoplay) stopAutoplay();
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", handleResize);
    }
  });
</script>

<div class="banners">
  {#if showEmpty && displaySlides.length === 0}
    <p>No hay banners disponibles</p>
  {:else if displaySlides.length > 0}
    <swiper-container
      class="u-carousel swiper-container__banners"
      bind:this={swiperInstance[0]}
      slides-per-view="1"
      loop={displaySlides.length > 1 ? "true" : "false"}
      speed="1500"
      effect="fade"
    >
      {#each displaySlides as banner, index (banner.displaySrc + "_" + (banner.orderView ?? 0) + "_" + index)}
        <swiper-slide>
          <button
            class="no-btn"
            type="button"
            aria-label={banner.title || "Banner"}
            on:click={() => handleBannerClick(banner)}
          >
            {#if isVideoSrc(banner.displaySrc)}
              <video
                autoplay
                muted
                loop
                playsinline
                on:error={() => markFailed(banner.displaySrc)}
              >
                <source
                  src={banner.displaySrc}
                  type="video/mp4"
                  on:error={() => markFailed(banner.displaySrc)}
                />
              </video>
            {:else}
              <img
                src={banner.displaySrc}
                alt={banner.title || "Banner"}
                loading="lazy"
                on:error={() => markFailed(banner.displaySrc)}
              />
            {/if}
          </button>
        </swiper-slide>
      {/each}
    </swiper-container>
  {/if}
</div>

<style>
  .banners {
    width: 100%;
    /* height: 55.67vw; */
  }
  .u-carousel {
    width: 100%;
    position: relative;
    overflow: hidden;
    z-index: 0;
    display: block;
    perspective: inherit;
    padding: 0;
  }
  .no-btn {
    margin: 0;
    padding: 0;
    border: none;
    width: 100%;
    cursor: pointer;
  }
  .u-carousel::after {
    content: "";
    position: absolute;
    height: 0;
    width: 100%;
    bottom: 62px;
    z-index: 1;
  }
  @media only screen and (min-width: 1024px) {
    .u-carousel {
      margin-bottom: -20vw;
      padding: 0;
    }
  }
  @media only screen and (max-width: 768px) {
    .banners {
      width: 100%;
      height: auto;
    }
  }
</style>
