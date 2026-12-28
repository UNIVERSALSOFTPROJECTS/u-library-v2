import axios from "axios"
import { normalizeGuestSportbookResponse } from "./guestSportbookUrl.js"
import { getOnlineBffBase, getGameLaunchBase, routeGameLaunchUrl } from "./gameLaunchRoutes.js"

let conf;
let headers = {};


const ServerConnection = (() => {

    const setConfig = (config) => {
        conf = config;
        const shouldSendTenantHeader = conf["x-tenant"] && conf.platform !== "DemoPlatform";
        headers = {
            "Content-Type": "application/json;charset=UTF-8",
            "site-id": conf.SITE_ID,
            "clientAuth": conf.CLIENT_AUTH, "client": conf.CLIENT_CODE, ...(shouldSendTenantHeader ? { "X-Tenant": conf["x-tenant"] } : {}),
            "Accept": "*",
        };
    }

    const wallet = {
        checkPreviewWithdrawal: async (token) => {
            let url = conf.API_KS + `/checkRetailWithdrawal/${token}`;
            return await axios.get(url, { headers });
        },
        accountNumber: async (token) => {
            let url = conf.API_KS + `/accountNumber/${token}`;
            return await axios.get(url, { headers });
        },

        consultUserWeb: async (token) => {
            let url = conf.API_KS + `/numero_cuenta/${token}`;
            return await axios.get(url, { headers });
        },
        retailWithdrawal: async (token, amount) => {
            let url = conf.API_KS + "/retailWithdrawal";
            let payload = { token, amount }
            return await axios.post(url, payload, { headers });
        },
        depositRetail: async (token, cod) => {
            let url = conf.API_KS + "/wallet/depositRetail";
            let payload = { token, cod }
            return axios.post(url, payload, { headers });
        },
        withdrawal_w: async (token, amount, bank, account, info, dni) => {
            let payload = { token, amount, bank, account, info, dni }
            let url = conf.API_KS + "/withdrawal";
            return await axios.post(url, payload, { headers });
        },
        bankDeposit: async (token, bankDeposit, base64Image = "") => {
            let payload = { ...bankDeposit, token, base64Image }
            let url = conf.API_KS + "/wallet/bankDeposit";
            return await axios.post(url, payload, { headers });
        },
        obtainPresignedURL: async (params) => {
            headers.secret = conf.API_GUEST_SECRET;
            return axios.post(`${conf.API_KS}/uploads/presigned-url`,params,{ headers });
        },
        getPayMethods: async (userToken) => {
            let url = `${getOnlineBffBase(conf)}/integrations/wallet/paymethods/${encodeURIComponent(userToken)}`;
            return await axios.get(url, { headers });
        },
        getPayLink: async (token, amount, type) => {
            let url = conf.API_KS + "/getpaylink/";
            return await axios.post(url, { token, amount, type }, { headers });
        },
        isDirectDepositUploadFileMode: () => {
            return typeof conf?.API_BO === "string" && conf.API_BO.trim().length > 0;
        },
        getPublicAssetUrl: (fileKey) => {
            const assets = conf?.ASSETS;
            const base = typeof assets === "string" ? assets : assets?.deposits ?? assets?.legacy ?? assets?.client;
            if (typeof base !== "string" || !base.trim()) throw "ASSETS_MANDATORY";
            return `${base.replace(/\/+$/, "")}/${fileKey.replace(/^\/+/, "")}`;
        },
    }
    const users = {
        getClientCode: () => {
            return conf.CLIENT_CODE;

        },
        getBalance: (userToken) => {
            let url = conf.API_KS + `/balance/${userToken}`;
            return axios.get(url, { headers });
        },
        verifyRollover: async (token) => {
            let url = conf.API_KS + `/verifyRollover?token=${token}`;
            const response = await axios.get(url, { headers })
            return response.data;
        },
        authInGame: async (agregatorToken) => {
            let url = conf.API_KS;
            const response = await axios.get(`${url}/authInGame/${agregatorToken}`, { headers });
            return response.data;
        },
        getCurrencyIdByCodeAgent: (id) => {
            let url = conf.API_KS + `/retailAgents/${id}/currencies`;
            return axios.get(url, { headers });
        },
        preRegister: (username, email, phone, platform, channel, orgMultiCurrency = "") => {
            let url = conf.API_KS + "/user/preRegister";
            if (!conf.org) throw "ORG_MANDATORY";
            let org = orgMultiCurrency == "" ? conf.org : orgMultiCurrency;
            let payload = { username, email, phone, org, platform, channel }
            console.log("RETURN", payload);
            return axios.post(url, payload, { headers });
        },
        login: (username, password, userType, turnstileToken = null, orgMultiCurrency = "") => {
            let org = orgMultiCurrency == "" ? conf.org : orgMultiCurrency;
            let url = conf.API_KS_AUTH != null ? conf.API_KS_AUTH + "/login" : "https://srv-prod.usoft-api88.net/lobby-bff-auth";
            let payload = { username, password, org, userType }
            headers['cf-turnstile-response'] = turnstileToken;
            return axios.post(url, payload, { headers });
        },
        register: (username, name, country, phone, email, password, date, operatorId, smscode, usertype, platform, currency, doctype = "", document = "") => {
            if (!currency) throw "CURRENCY_MANDATORY";
            if (!conf.domain) throw "DOMAIN_MANDATORY";
            let url = conf.API_KS + "/user";
            let payload = { username, name, phone, email, currency, password, date, smscode, country, operatorId, doctype: doctype, document: document, birthday: date, domain: conf.domain, usertype, platform, org: conf.org }
            return axios.post(url, payload, { headers });
        },
        resetPassword: (data) => {
            const org = data.org || conf.org;
            if (!org) throw "ORG_MANDATORY";
            const url = window.origin + "/resetPassword";
            let payload = { email: data.email, url, org };
            return axios.post(`${conf.API_KS}/resetPassword`, payload, { headers });
        },
        confirmResetPassword: (temporalToken) => {
            if (!conf.org) throw "ORG_MANDATORY";
            let payload = { token: temporalToken, org: conf.org };
            return axios.post(`${conf.API_KS}/confirmResetPassword`, payload, { headers });
        },
        getMyAccount: (userToken) => {
            let url = conf.API_KS + `/myaccount/` + userToken;
            return axios.get(url, { headers });
        },
        saveMyAccount: (user) => {
            let payload = user;
            return axios.post(`${conf.API_KS}/user/myAccount`, payload, { headers });
        },
        changePassword: (userToken, newPassword, oldpass) => {
            let payload = { userToken, newPassword, oldpass }
            return axios.post(`${conf.API_KS}/changepassword`, payload, { headers });
        },
        getMovements: (token, dateStringFrom, dateStringTo, filter) => {
            let url = conf.API_KS + `/wallet/${token}/${dateStringFrom}/${dateStringTo}/${filter}/movements`;
            return axios.get(url, { headers });
        }
    }
    const game = {
        getBrandList: (category) => {
            let url = conf.API_KS + `/brands?m=wb`;
            url += category != "all" ? "&c=" + category : ""
            return axios.get(url, { headers });
        },
        gameTypes: async () => {
            const response = await axios.get(`${conf.API}/gameTypes?c=slot&m=wb`, { headers });
            return response.data;
        },
        getFavGames: async (userToken, category) => {
            const response = await axios.get(`${conf.API}/favs?c=${category}&m=wb&t=${userToken}`, { headers });
            return response.data;
        },
        saveFav: async (userToken, gameId, action) => {
            const payload = { action, g: gameId, t: userToken };
            const response = await axios.post(`${conf.API}/saveFavs`, payload, { headers });
            return response.data;
        },
        authInGame: async (agregatorToken) => {
            let url = conf.API_KS + `/authInGame/${agregatorToken}`;
            console.log(url, "desde server");
            return await axios.get(url, { headers });
        },
        getGameURL: async (gameapi_url, game, usertoken, modeGame, type_view = "") => {
            let mode = game.provider === "gr" || game.provider === "ptp" ? modeGame : game.mode;
            let isMultipleView = type_view === "multiple" ? "&game_multiple=true" : "";
            let queryUrl = game.provider === "pg" ? "&r=url" : "";
            let url = `${getGameLaunchBase(conf, game, gameapi_url)}/launch?gameid=${game.gameid}&p=${game.provider}${queryUrl}&b=${game.brand}&m=${mode}&sessionid=${usertoken}${isMultipleView}`;
            let response = await axios.get(url, { headers });
            return response.data;
        },
        getURLDemo: async (url) => {
            const response = await axios.get(routeGameLaunchUrl(conf, url), { headers });
            return response.data;
        },
        getURL: async (url) => {
            const response = await axios.get(routeGameLaunchUrl(conf, url), { headers });
            return response.data;
        },
        openLegacyAltenarGuest: async (gameId, page = "") => {
            const params = new URLSearchParams({ gameid: gameId, p: "ank", b: "ANAAAAAA", m: "md", t: "123456789", r: "r" });
            if (page === "live") params.set("section", "live");
            params.append("r", "url");
            const response = await axios.get(`${getOnlineBffBase(conf)}/integrations/games/altenar/guest-launch?${params}`, { headers });
            return response.data;
        },
        openGuestSportbook: async (payload = {}) => {
            const request = {
                org: payload.org || conf.org,
                clientCode: payload.clientCode || conf.CLIENT_CODE,
                sportView: payload.sportView || "sport",
                lang: payload.lang || "es",
                mode: payload.mode,
                device: payload.device,
            };
            const response = await axios.post(`${getOnlineBffBase(conf)}/sportbook/guest-launch`, request, { headers });
            return normalizeGuestSportbookResponse(response.data);
        },
        getSportbookConfig: async (payload = {}) => {
            const response = await axios.get(`${conf.API_KS}/sportbook/config`, {
                headers,
                params: {
                    clientCode: payload.clientCode || conf.CLIENT_CODE,
                }
            });
            return response.data;
        },
        openAuthenticatedSportbook: async (gameapi_url, payload = {}) => {
            const params = new URLSearchParams({
                sessionid: payload.sessionToken || payload.token || "",
                m: payload.mode || "wb",
                sport_view: payload.sportView || "sport",
                lang: payload.lang || "es",
            });
            const response = await axios.get(`${getGameLaunchBase(conf)}/sportbook/launch?${params.toString()}`, { headers });
            return response.data;
        },
        openCmsWagerGame: async (sessionToken, gameId, mode) => {
            const response = await axios.get(
                `${getGameLaunchBase(conf)}/launch?gameid=${gameId}&p=cmsw&b=CMSWager&m=${mode}&sessionid=${sessionToken}&r=url&sport_view=sport&lang=es`,
                { headers }
            );
            return response.data;
        },
        getGameList: (category, section, page = 1, currency = 'USD', xpage = 20) => {
            let url = conf.API_KS + `/games?c=${category}&m=wb&page=${page}&xpage=${xpage}&curr=${currency}`;
            if (typeof section == 'object' && section.brand) url += `&b=${section.brand}`;
            else if (typeof section == 'object' && section.search) url += `&g=${section.search}`;
            else if (section == "TOP") url += `&o=200000`;
            else if (section == "POP") url += `&o=100000`;
            else if (section == "NEW") url += `&n=true`;
            else if (/BACC|RLIV|BJLIV|MWLIV|LOTTO|SICBO|TVLIV|DROP|CLASS|RULE|TABL|MEGA|FAST/.test(section)) url += `&t=${section}`;
            return axios.get(url, { headers });
        },
        getGameListV2: async (category, section, page = 1, currency = 'USD', xpage = 20) => {
            let url = `${conf.API}/games?c=${category}&page=${page}&xpage=${xpage}`;
            if (section !== "ALL") {
                // Verificar si `section` contiene un filtro de búsqueda
                if (typeof section === 'object') {
                    if (section.searchAll) {
                        url += `&a=${section.searchAll}`;
                    } else if (section.search) {
                        url += `&g=${section.search}`;
                    }
                }
                // Otras condiciones para secciones específicas
                if (/BACC|TABLE|MEGAW|INDI|VIRT|DICE|SINGLE|RULE|RLIV|BINGO|BJLIV|MWLIV|LOTTO|SICBO|TVLIV|DROP|CLAS|FAST/.test(section)) {
                    url += `&t=${section}`;
                } else if (section === "TOP") {
                    url += "&o=200000";
                } else if (section === "POP") {
                    url += "&o=100000";
                } else if (section === "NEW") {
                    url += "&n=true";
                } else if (section && typeof section !== 'object') {
                    url += `&b=${section}`;
                }
            }
            const response = await axios.get(url, { headers });
            return response.data;
        },
        getGamesTypeSlot: () => {
            let url = `${getOnlineBffBase(conf)}/integrations/games/types?cat=slot&type=wb&client=${conf.CLIENT_ID}`;
            return axios.get(url, { headers });
        }
        ,
        getTopGames: async () => {
            let url = conf.API + `/top-games`;
            const response = await axios.get(url, { headers });
            console.log("res? ", response);
            return response;
        }
    }
    /* PARA Universal User API */
    const u_wallet = {
        checkPendingCashout: async (token) => {
            headers['Authorization'] = token;
            var url = conf.API + `/api/casino/wallet/cashout/checkPending`;
            return await axios.get(url, { headers });
        },
        listBankAccounts: async (userToken) => {
            if (!conf) throw ("CONF ID EMPTY");
            if (!conf.platformId) throw ("platformId EMPTY");
            headers['Authorization'] = userToken;
            let url = conf.API + "/api/casino/bankAccounts?platformId=" + conf.platformId;
            return await axios.get(url, { headers });
        },
        bankDeposit: async (token, bankDeposit) => {
            if (!bankDeposit.playerId) throw ("PLAYERID EMPTY");
            if (!bankDeposit.currency) throw ("CURRENCY EMPTY");
            let payload = { ...bankDeposit, token }
            let url = conf.API + "/api/casino/wallet/bankDeposit";
            payload.platformId = conf.platformId;
            return await axios.post(url, payload, { headers });
        },
        confirmCashin: async (token, data) => {
            headers['Authorization'] = token;
            let payload = { ...data }
            let url = conf.API + "/api/casino/wallet/confirmCashin";
            payload.platformId = conf.platformId;
            return await axios.post(url, payload, { headers });
        },
        checkOperationCode: async (token, code) => {
            headers['Authorization'] = token;
            let url = conf.API + "/api/casino/wallet/deposit/checkOperationCode?code=" + code;
            return await axios.get(url, { headers });
        },
        withdrawalBank: async (token, params) => {
            headers['Authorization'] = token;
            let payload = {
                ...params,
                platformId: conf.platformId
            }
            let url = conf.API + "/api/casino/wallet/bankWithdrawal";
            return await axios.post(url, payload, { headers });
        },
        cashout: async (token, params) => {//retirar efectivo
            headers['Authorization'] = token;
            let payload = { ...params }
            let url = conf.API + "/api/casino/wallet/cashout";
            return await axios.post(url, payload, { headers });
        },
        transactions: async (params,) => {
            console.log("Params", params);
            headers['token'] = params.token;
            let url = conf.API + "/api/casino/wallet/transactions?playerId=" + params.playerId + "&page=" + params.page + "&xpage=" + params.xpage + "&from=" + params.from + "&to=" + params.to + "&filter=" + params.type;
            return await axios.get(url, { headers });
        }

    }

    const u_user = {
        getBalance: (userToken) => {
            return axios.get(conf.API + `/api/casino/balance/${userToken}`, { headers });
        },
        refreshToken: (userToken) => {
            return axios.get(conf.API + `/api/casino/refreshToken/${userToken}`, { headers });
        },
        myAccount: (userToken) => {
            let url = conf.API + `/api/casino/myAccount/${userToken}`;
            return axios.get(url, { headers });
        },
        preRegister: (payload) => {
            if (!conf.platformId) throw ("PLATFORM ID EMPTY");
            var url = conf.API + "/api/casino/user/preRegister";
            //console.log("conf here: ",conf)
            if (!conf.org) throw "ORG_MANDATORY";
            var payload_ = {
                username: payload.username,
                email: payload.email,
                phone: payload.countryPrefix + payload.phone,
                org: conf.org,
                platform: conf.org,
                platformId: conf.platformId,

            }
            return axios.post(url, payload_, { headers });
        },
        // login: async (username, password) => {
        //     const payload = { username, password };
        //     console.log("headers", headers);
        //     try {
        //         const response = await fetch(conf.API + "/ol/auth/login", {
        //             method: "POST",
        //             headers: {
        //                 ...headers,
        //                 "Content-Type": "application/json;charset=UTF-8",
        //             },
        //             body: JSON.stringify(payload),
        //         });

        //         if (!response.ok) {
        //             const errorText = await response.text();
        //             throw new Error(`HTTP ${response.status}: ${errorText}`);
        //         }

        //         const data = await response.json();
        //         return data;

        //     } catch (error) {
        //         console.error("❌ Error en login:", error);
        //         throw error;
        //     }
        // },
        login: (username, password) => {
            let payload = { username, password }
            console.log("headers", headers);

            return axios.post(conf.API_KS_AUTH + "/login", payload, { headers });
            // return axios.post(conf.API + "/api/casino/login", payload, { headers });

        },
        register: (payload) => {
            if (!payload.currency) throw "CURRENCY_MANDATORY";
            if (!conf.domain) throw "DOMAIN_MANDATORY";
            if (!conf.platformId) throw "PLATFORMID_EMPTY";
            var url = conf.API + "/api/casino/user";
            var payload_ = {
                username: payload.username,
                name: payload.name,
                phone: payload.countryPrefix + payload.phone,
                email: payload.email,
                currency: payload.currency,
                password: payload.password,
                birthday: payload.birthday,
                smscode: payload.smscode,
                country: payload.countryCode,
                operatorId: '',
                doctype: payload.doctype,
                document: payload.document,
                domain: conf.domain,
                usertype: 'W',
                platformId: conf.platformId,
                org: conf.org
            }
            return axios.post(url, payload_, { headers });
        },
        saveMyAccount: (user) => {
            var payload = user;
            var user_storage = JSON.parse(sessionStorage.getItem("user"))
            payload.token = user_storage.token;
            payload.agregatorToken = user_storage.agregatorToken;
            var url = conf.API + "/api/casino/myAccount";
            headers.agregatorToken = payload.agregatorToken;
            headers.Authorization = payload.token;
            return axios.post(url, payload, { headers })
        },

        changePassword: (userToken, payload) => {
            var payload_ = {
                newPassword: payload.new_Password,
                oldPassword: payload.old_Password
            }
            headers.Authorization = userToken;
            console.log(payload_);
            var url = conf.API + "/api/casino/changepassword";
            return axios.post(url, payload_, { headers })
        },

        recoverPassword: (payload) => {
            var payload_ = {
                email: payload.email,
                platformId: conf.platformId,
                platform: conf.org,
            }
            return axios.post(conf.API + "/api/casino/forgotPassword", payload_)
        },
        generateSignatureToOrderPayIn:async (payload,usertoken_nc) => {
            return await axios.post(getOnlineBffBase(conf) + "/integrations/wallet/nxpay/signature", payload,{
                                                headers: {
                                                "Content-Type": "application/json;charset=UTF-8",
                                                "x-token": usertoken_nc,
                                                "X-Client-Code": conf.CLIENT_CODE,
                                                "Accept": "*",
                                                }
                                    })
        }
    }

    const u_game = {
        gameURLTest: async (game, usertoken) => {
            // Construir la URL básica
            let url = `${getGameLaunchBase(conf, game)}/launch?gameid=${game.id}&m=wb&p=${game.provider}&sessionid=${usertoken}`;

            // Agregar el parámetro &view=ESPORTS-HUB si game.provider es igual a "pnc"
            if (game.provider === "pnc") {
                url += "&view=ESPORTS-HUB";
            }

            // Realizar la petición con la URL final
            const response = await axios.get(url, { headers });

            // Retornar la URL o la respuesta (según lo que esperes)
            return response;
        }

    }

    const bannerRequests = new Map();

    const buildBannersHeaders = (config) => {
        const c = config || conf || {};
        const shouldSendTenantHeader = c["x-tenant"] && c.platform !== "DemoPlatform";
        return {
            "Content-Type": "application/json;charset=UTF-8",
            "site-id": c.SITE_ID,
            "clientAuth": c.CLIENT_AUTH,
            "client": c.CLIENT_CODE,
            ...(shouldSendTenantHeader ? { "X-Tenant": c["x-tenant"] } : {}),
            "Accept": "*",
        };
    };

    const banners = {
        // Un único GET /banners en vuelo por tenant; los headers se derivan del conf recibido
        // para no mezclar clientes aunque dos marcas compartan el bundle.
        getBanners: async (config, { force = false } = {}) => {
            const c = config || conf;
            if (!c?.API_KS) return { data: [] };
            const key = `${c.API_KS}|${c.SITE_ID || ""}|${c.CLIENT_CODE || ""}`;
            if (!force && bannerRequests.has(key)) return bannerRequests.get(key);
            const request = axios
                .get(`${c.API_KS}/banners`, { headers: buildBannersHeaders(c) })
                .then((response) => response.data)
                .finally(() => bannerRequests.delete(key));
            bannerRequests.set(key, request);
            return request;
        }
    }
    /* */
    return { setConfig, wallet, users, game, u_user, u_wallet, u_game, banners }

})()

export default ServerConnection
