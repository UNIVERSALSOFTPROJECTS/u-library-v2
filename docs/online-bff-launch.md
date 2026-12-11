# Launch online via BFF

La base se obtiene de conf.API_KS. No se fija un dominio global ni se modifica
conf.GAMEAPI_URL para otros consumidores. Mantener setConfig antes del launch.

## Rutas

- Launch general, CMSWager y u_game: GET {API_KS}/integrations/games/launch.
- Deportes autenticados: GET {API_KS}/integrations/games/sportbook/launch.
- Deportes guest unificados: POST {API_KS}/sportbook/guest-launch.
- Altenar guest legacy: GET {API_KS}/integrations/games/altenar/guest-launch.

getURL/getURLDemo adaptan /launch y /sportbook/launch solamente cuando la URL
pertenece a GAMEAPI_URL o GAME_JAVA_API_URL configurados. Conservan la query
original, incluidos parametros duplicados. Las URLs ya migradas y las de
proveedores externos no se reescriben. Digitain conserva launch/init existentes.

No cambian los contratos de respuesta, los tokens, los modos especiales,
el contenido de los descriptores ni la URL final del iframe. No hay fallback
directo si falta API_KS o falla una ruta BFF migrada. No se cambian pagos,
balances, registro, login, SDK ni WebSockets.

## Limites y despliegue

Betbuq guest legacy sigue usando GAME_JAVA_API_URL/betbuq/opengame: no tiene
equivalente en el BFF revisado y el guest unificado no soporta ese proveedor.
Requiere un bloque separado de backend y pruebas antes de cambiar su contrato.
Las URLs guest finales del proveedor (por ejemplo First) permanecen como URLs
de iframe; no son peticiones al backend para solicitar un launch.

Desplegar las rutas BFF antes de consumir esta version. Altenar guest requiere
frontend-proxy.altenar-base-url configurado en lobby-bff. Despues actualizar la
dependencia de cada frontend y reconstruirlo; un pull de esta libreria no
actualiza dependencias instaladas ni commits fijados, como el de Playnova.
No se modificaron ni instalaron dependencias de los frontends en este cambio.

## Verificacion

    node --test tests/guestSportbookUrl.test.js tests/gameLaunchRoutes.test.js

Los tests ejecutan los metodos reales de server.js contra HTTP loopback, sin
proveedores ni bases de datos. Comprueban destinos por frontend, cabeceras,
query, modos, respuestas, errores sin reintento, Digitain y compilacion Svelte
del componente Altenar modificado. No certifican el entorno desplegado.

El build Rollup completo esta bloqueado por imports CSS sin procesar. Se
reprodujo tambien con los fuentes originales de HEAD cargados en memoria;
no se modifico rollup.config.js para resolver ese problema ajeno al launch.
