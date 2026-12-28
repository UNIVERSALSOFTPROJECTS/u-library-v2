import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import backend from "../src/js/server.js";
import {
  loadBanners,
  refreshBanners,
  clearBannersCache,
  getCachedBannersResponse,
  selectBannersFor,
  getBannersCacheKey,
} from "../src/js/stores/banners.js";

let server, origin;
const calls = [];

const carouselFor = (page, image) => ({
  title: `Carrusel ${page}`,
  status: 1,
  section: "top_full",
  device: "Desktop",
  language: "ES",
  items: [
    {
      imgUrl: image,
      title: image,
      status: 1,
      timeInterval: 5,
      orderView: 1,
      eventClick: `onCategoryChange('${page}')`,
      startTime: "",
      endTime: "",
    },
  ],
});

before(async () => {
  server = http.createServer((req, res) => {
    const headers = req.headers;
    calls.push({ url: req.url, headers });
    const data =
      headers.client === "LATI"
        ? [carouselFor("home", "lati-home.png"), carouselFor("slot", "lati-slot.png"), carouselFor("crash", "lati-crash.png")]
        : [carouselFor("slot", "other-slot.png")];
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("un solo GET /banners por tenant, sin llamadas extra al cambiar de página", async () => {
  clearBannersCache();
  calls.length = 0;
  const conf = { API_KS: origin, SITE_ID: "35", CLIENT_CODE: "LATI", CLIENT_AUTH: "auth-1" };
  backend.setConfig(conf);

  // Dos montajes simultáneos comparten la petición en vuelo.
  await Promise.all([loadBanners(conf), loadBanners(conf)]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "/banners");
  assert.equal(calls[0].headers.client, "LATI");
  assert.equal(calls[0].headers["site-id"], "35");

  assert.equal(getCachedBannersResponse(conf).data.length, 3);

  // Navegar entre verticales sólo re-filtra en memoria; Home ve todos los banners del cliente.
  assert.equal(selectBannersFor({ conf, page: "home" }).length, 3);
  assert.equal(selectBannersFor({ conf, page: "home" })[0].imgUrl, "lati-home.png");
  assert.equal(selectBannersFor({ conf, page: "slot" })[0].imgUrl, "lati-slot.png");
  assert.equal(selectBannersFor({ conf, page: "crash" })[0].imgUrl, "lati-crash.png");
  assert.equal(selectBannersFor({ conf, page: "scratch" }).length, 0);
  assert.equal(calls.length, 1);
});

test("caché aislada por cliente y refreshBanners fuerza una nueva petición", async () => {
  clearBannersCache();
  calls.length = 0;
  const lati = { API_KS: origin, SITE_ID: "35", CLIENT_CODE: "LATI", CLIENT_AUTH: "auth-1" };
  const other = { API_KS: origin, SITE_ID: "99", CLIENT_CODE: "OTHER", CLIENT_AUTH: "auth-2" };
  assert.notEqual(getBannersCacheKey(lati), getBannersCacheKey(other));

  await loadBanners(lati);
  await loadBanners(other);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].headers.client, "LATI");
  assert.equal(calls[1].headers.client, "OTHER");

  // Cada cliente ve únicamente sus banners aunque compartan API_KS.
  assert.equal(selectBannersFor({ conf: lati, page: "home" }).length, 3);
  assert.equal(selectBannersFor({ conf: lati, page: "home" })[0].imgUrl, "lati-home.png");
  assert.equal(selectBannersFor({ conf: other, page: "home" }).length, 1);
  assert.equal(selectBannersFor({ conf: other, page: "slot" })[0].imgUrl, "other-slot.png");

  await refreshBanners(lati);
  assert.equal(calls.length, 3);
  assert.equal(calls[2].headers.client, "LATI");
});
