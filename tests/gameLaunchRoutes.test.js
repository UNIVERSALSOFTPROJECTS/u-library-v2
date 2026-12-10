import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFileSync } from "node:fs";
import { compile } from "svelte/compiler";
import backend from "../src/js/server.js";
import { getOnlineBffBase, getGameLaunchBase, routeGameLaunchUrl } from "../src/js/gameLaunchRoutes.js";

let server, origin, config;
let status = 200;
const calls = [];
const reply = { url: "https://provider.fixture.invalid/game", fast_server: "fixture-fast", extra: 7 };

before(async () => {
    server = http.createServer((req, res) => {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            calls.push({ url: new URL(req.url, origin), headers: req.headers, method: req.method, body });
            res.writeHead(status, { "Content-Type": "application/json" });
            res.end(JSON.stringify(reply));
        });
    });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    origin = `http://127.0.0.1:${server.address().port}`;
    config = { API_KS: `${origin}/lobby-bff/`, GAMEAPI_URL: `${origin}/legacy/api`,
        GAME_JAVA_API_URL: `${origin}/legacy-java/api`, CLIENT_CODE: "FIXTURE", CLIENT_AUTH: "fixture-auth", SITE_ID: "41" };
    backend.setConfig(config);
});
after(async () => { await new Promise(resolve => server.close(resolve)); });

for (const provider of ["nvbc", "gr", "ptp", "pg", "tv", "th", "ngt"]) {
    test(`${provider}: launch uses the configured BFF and preserves modes, headers and response`, async () => {
        const result = await backend.game.getGameURL(config.GAMEAPI_URL,
            { provider, gameid: "fixture-game", brand: "Fixture", mode: "wb" }, "fixture-session", "mb", "multiple");
        assert.deepEqual(result, reply);
        const call = calls.at(-1);
        assert.equal(call.url.pathname, "/lobby-bff/integrations/games/launch");
        assert.equal(call.url.searchParams.get("m"), ["gr", "ptp"].includes(provider) ? "mb" : "wb");
        assert.equal(call.url.searchParams.get("game_multiple"), "true");
        assert.equal(call.url.searchParams.get("sessionid"), "fixture-session");
        assert.equal(call.url.searchParams.get("r"), provider === "pg" ? "url" : null);
        assert.equal(call.headers.client, "FIXTURE");
        assert.equal(call.headers.clientauth, "fixture-auth");
    });
}

test("legacy URL and demo callers preserve the raw query through BFF without double prefixes", async () => {
    const query = "?gameid=fixture&p=ank&sessionid=a%2Bb&r=r&r=url&empty=&lang=es&section=live";
    for (const method of ["getURL", "getURLDemo"]) {
        assert.deepEqual(await backend.game[method](`${config.GAMEAPI_URL}/launch${query}`), reply);
        assert.equal(calls.at(-1).url.pathname, "/lobby-bff/integrations/games/launch");
        assert.equal(calls.at(-1).url.search, query);
    }
    const alreadyBff = `${origin}/lobby-bff/integrations/games/launch${query}`;
    assert.equal(routeGameLaunchUrl(config, alreadyBff), alreadyBff);
    const providerUrl = "https://provider.fixture.invalid/launch?token=fixture";
    assert.equal(routeGameLaunchUrl(config, providerUrl), providerUrl);
    assert.equal(routeGameLaunchUrl(config, `${config.GAME_JAVA_API_URL}/launch${query}`),
        `${origin}/lobby-bff/integrations/games/launch${query}`);
    assert.equal(routeGameLaunchUrl(config, `${config.GAMEAPI_URL}/sportbook/launch${query}`),
        `${origin}/lobby-bff/integrations/games/sportbook/launch${query}`);
    assert.equal(routeGameLaunchUrl(config, `${config.GAMEAPI_URL}/balance?token=fixture`),
        `${config.GAMEAPI_URL}/balance?token=fixture`);
});

test("authenticated sportbook ignores the old backend base but preserves its request contract", async () => {
    assert.deepEqual(await backend.game.openAuthenticatedSportbook(config.GAMEAPI_URL,
        { sessionToken: "fixture+session", sportView: "live", lang: "pt", mode: "mb" }), reply);
    assert.equal(calls.at(-1).url.pathname, "/lobby-bff/integrations/games/sportbook/launch");
    assert.deepEqual(Object.fromEntries(calls.at(-1).url.searchParams),
        { sessionid: "fixture+session", m: "mb", sport_view: "live", lang: "pt" });
});

test("guest sportbook keeps its POST and payload through BFF", async () => {
    assert.deepEqual(await backend.game.openGuestSportbook({ org: "FIXTURE", clientCode: "FIXTURE", sportView: "live", lang: "es", mode: "wb", device: "desktop" }), reply);
    const call = calls.at(-1);
    assert.equal(call.method, "POST");
    assert.equal(call.url.pathname, "/lobby-bff/sportbook/guest-launch");
    assert.deepEqual(JSON.parse(call.body), { org: "FIXTURE", clientCode: "FIXTURE", sportView: "live", lang: "es", mode: "wb", device: "desktop" });
});

test("legacy Altenar guest preserves prematch, live and duplicate r parameters", async () => {
    for (const page of ["", "live"]) {
        assert.deepEqual(await backend.game.openLegacyAltenarGuest("67000_ank", page), reply);
        const call = calls.at(-1);
        assert.equal(call.url.pathname, "/lobby-bff/integrations/games/altenar/guest-launch");
        assert.deepEqual(call.url.searchParams.getAll("r"), ["r", "url"]);
        assert.equal(call.url.searchParams.get("t"), "123456789");
        assert.equal(call.url.searchParams.get("gameid"), "67000_ank");
        assert.equal(call.url.searchParams.get("section"), page || null);
    }
});

test("CMSWager and u_game preserve their distinct response shapes", async () => {
    assert.deepEqual(await backend.game.openCmsWagerGame("fixture-session", "cmsw-game", "mb"), reply);
    assert.equal(calls.at(-1).url.pathname, "/lobby-bff/integrations/games/launch");
    assert.equal(calls.at(-1).url.searchParams.get("p"), "cmsw");
    const response = await backend.u_game.gameURLTest({ id: "fixture", provider: "pnc" }, "fixture-session");
    assert.deepEqual(response.data, reply);
    assert.equal(calls.at(-1).url.searchParams.get("view"), "ESPORTS-HUB");
});

test("Digitain keeps its original launch and init endpoints", async () => {
    assert.equal(getGameLaunchBase({}, { provider: "edg" }, "legacy"), "legacy");
    for (const suffix of ["/launch?p=edg&gameid=8042022_digitain", "/e-digtain/init?t=-"]) {
        const url = `${config.GAMEAPI_URL}${suffix}`;
        assert.equal(routeGameLaunchUrl(config, url), url);
    }
    await backend.game.getGameURL(config.GAMEAPI_URL, { provider: "edg", gameid: "8042022_digitain", mode: "wb" }, "fixture", "wb");
    assert.equal(calls.at(-1).url.pathname, "/legacy/api/launch");
});

test("different frontend configurations select their own BFF", async () => {
    for (const prefix of ["/online-a", "/online-b"]) {
        backend.setConfig({ ...config, API_KS: `${origin}${prefix}/` });
        await backend.game.openCmsWagerGame("fixture", "cmsw", "wb");
        assert.equal(calls.at(-1).url.pathname, `${prefix}/integrations/games/launch`);
    }
    backend.setConfig(config);
});

test("invalid BFF configuration never falls back to a direct service", async () => {
    const before = calls.length;
    for (const API_KS of [undefined, "", "//fixture.invalid", "https://user:pass@fixture.invalid", "file:///fixture", "/bff?target=x", "/bf\nf"]) {
        backend.setConfig({ ...config, API_KS });
        await assert.rejects(backend.game.openCmsWagerGame("fixture", "cmsw", "wb"));
    }
    assert.equal(calls.length, before);
    assert.equal(getOnlineBffBase({ API_KS: "/lobby-bff/" }), "/lobby-bff");
    backend.setConfig(config);
});

test("upstream errors propagate once, without retry or direct fallback", async () => {
    try {
        for (const code of [401, 403, 404, 429, 502, 503]) {
            status = code;
            const before = calls.length;
            await assert.rejects(backend.game.openCmsWagerGame("fixture", "cmsw", "wb"), error => error.response.status === code);
            assert.equal(calls.length, before + 1);
        }
    } finally { status = 200; }
});

test("Altenar component uses the BFF guest helper and still compiles", () => {
    const source = readFileSync(new URL("../src/lib/pages/SportbookAltenarPage.svelte", import.meta.url), "utf8");
    assert.ok(source.includes("backend.game.openLegacyAltenarGuest(gameId, options?.page)"));
    assert.ok(!source.includes("game-api-jv"));
    assert.doesNotThrow(() => compile(source, { generate: "ssr" }));
});
