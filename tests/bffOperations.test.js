import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import backend from "../src/js/server.js";

let server, origin;
let status = 200;
const calls = [];
const reply = { fixture: true, unknownField: "preserved" };
const config = { CLIENT_CODE: "FIXTURE", CLIENT_AUTH: "fixture-auth", CLIENT_ID: "34", SITE_ID: "41" };
const payload = { amount: 1234, currency: "USD", customerName: "Fixture", extra: "unchanged" };

before(async () => {
    server = http.createServer((req, res) => {
        let body = "";
        req.on("data", chunk => body += chunk);
        req.on("end", () => {
            calls.push({ url: new URL(req.url, origin), method: req.method, headers: req.headers, body });
            res.writeHead(status, { "Content-Type": "application/json" });
            res.end(JSON.stringify(reply));
        });
    });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });

for (const prefix of ["/online-a/lobby-bff", "/online-b/lobby-bff"]) {
    test(`${prefix}: paymethods uses the frontend BFF, preserving response and client headers`, async () => {
        backend.setConfig({ ...config, API_KS: `${origin}${prefix}/` });
        const response = await backend.wallet.getPayMethods("fixture-token");
        assert.deepEqual(response.data, reply);
        const call = calls.at(-1);
        assert.equal(call.url.pathname, `${prefix}/integrations/wallet/paymethods/fixture-token`);
        assert.equal(call.method, "GET");
        assert.equal(call.url.search, "");
        assert.equal(call.headers.client, "FIXTURE");
        assert.equal(call.headers.clientauth, "fixture-auth");
    });

    test(`${prefix}: catalog preserves the client ID, filters and Axios response`, async () => {
        backend.setConfig({ ...config, API_KS: `${origin}${prefix}`, API_GAMES_NODE: "https://must-not-call.invalid" });
        const response = await backend.game.getGamesTypeSlot();
        assert.deepEqual(response.data, reply);
        const call = calls.at(-1);
        assert.equal(call.url.pathname, `${prefix}/integrations/games/types`);
        assert.deepEqual(Object.fromEntries(call.url.searchParams), { cat: "slot", type: "wb", client: "34" });
        assert.equal(call.headers.clientauth, "fixture-auth");
    });

    test(`${prefix}: Nexo preserves payload, amount and x-token without a direct wallet request`, async () => {
        backend.setConfig({ ...config, API_KS: `${origin}${prefix}/`, API_WALLET: "https://must-not-call.invalid" });
        const original = JSON.stringify(payload);
        const response = await backend.u_user.generateSignatureToOrderPayIn(payload, "fixture_1_user");
        assert.deepEqual(response.data, reply);
        const call = calls.at(-1);
        assert.equal(call.method, "POST");
        assert.equal(call.url.pathname, `${prefix}/integrations/wallet/nxpay/signature`);
        assert.equal(call.body, original);
        assert.equal(JSON.stringify(payload), original);
        assert.equal(call.headers["x-token"], "fixture_1_user");
        assert.equal(call.headers["x-client-code"], "FIXTURE");
        assert.equal(call.headers.authorization, undefined);
        assert.equal(call.headers["content-type"], "application/json;charset=UTF-8");
    });
}

test("paymethods keeps reserved token characters inside the path segment", async () => {
    backend.setConfig({ ...config, API_KS: `${origin}/lobby-bff` });
    await backend.wallet.getPayMethods("fixture+token?x=1");
    const call = calls.at(-1);
    assert.equal(call.url.pathname, "/lobby-bff/integrations/wallet/paymethods/fixture%2Btoken%3Fx%3D1");
    assert.equal(call.url.search, "");
});

test("errors propagate once per call without retry or direct-service fallback", async () => {
    backend.setConfig({ ...config, API_KS: `${origin}/lobby-bff` });
    try {
        for (const code of [400, 401, 403, 404, 409, 429, 500, 502, 503]) {
            status = code;
            for (const invoke of [() => backend.wallet.getPayMethods("fixture"),
                () => backend.game.getGamesTypeSlot(),
                () => backend.u_user.generateSignatureToOrderPayIn(payload, "fixture_1_user")]) {
                const before = calls.length;
                await assert.rejects(invoke(), error => error.response.status === code);
                assert.equal(calls.length, before + 1);
            }
        }
    } finally { status = 200; }
});

test("missing BFF blocks every migrated operation without consulting another environment", async () => {
    backend.setConfig({ ...config, API_WALLET: "https://must-not-call.invalid", API_GAMES_NODE: "https://must-not-call.invalid" });
    const before = calls.length;
    await assert.rejects(backend.wallet.getPayMethods("fixture"), /BFF_API_KS_REQUIRED/);
    assert.throws(() => backend.game.getGamesTypeSlot(), /BFF_API_KS_REQUIRED/);
    await assert.rejects(backend.u_user.generateSignatureToOrderPayIn(payload, "fixture"), /BFF_API_KS_REQUIRED/);
    assert.equal(calls.length, before);
});
