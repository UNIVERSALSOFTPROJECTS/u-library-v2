export function getOnlineBffBase(config) {
    const configured = config?.API_KS;
    if (typeof configured !== "string" || !configured.trim()) throw new Error("BFF_API_KS_REQUIRED");
    const base = configured.trim().replace(/\/+$/, "");
    if (!base || /[?#\\\s]/.test(base) || base.startsWith("//")) throw new Error("INVALID_BFF_API_KS");
    if (!base.startsWith("/")) {
        const parsed = new URL(base);
        if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) {
            throw new Error("INVALID_BFF_API_KS");
        }
    }
    return base;
}

export function getGameLaunchBase(config, game = {}, legacyBase = config?.GAMEAPI_URL) {
    // Digitain keeps its existing launch/init contract until its separate migration.
    if (game.provider === "edg" || game.gameid === "8042022_digitain" || game.id === "8042022_digitain") {
        return legacyBase;
    }
    return `${getOnlineBffBase(config)}/integrations/games`;
}

export function routeGameLaunchUrl(config, url) {
    if (typeof url !== "string") return url;
    const queryStart = url.indexOf("?");
    const path = queryStart < 0 ? url : url.slice(0, queryStart);
    const query = queryStart < 0 ? "" : url.slice(queryStart);
    const params = new URLSearchParams(query.slice(1));
    if (params.get("p") === "edg" || params.get("gameid") === "8042022_digitain") return url;

    // Only rewrite launches against configured backend bases, never arbitrary provider URLs.
    for (const configured of [config?.GAMEAPI_URL, config?.GAME_JAVA_API_URL]) {
        if (typeof configured !== "string" || !configured.trim()) continue;
        const base = configured.replace(/\/+$/, "");
        for (const suffix of ["/launch", "/sportbook/launch"]) {
            if (path === `${base}${suffix}`) {
                return `${getGameLaunchBase(config)}${suffix}${query}`;
            }
        }
    }
    return url;
}
