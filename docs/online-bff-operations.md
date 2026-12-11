# Operaciones online via BFF

## Cambios acotados

- wallet.getPayMethods: GET {API_KS}/integrations/wallet/paymethods/{token}.
  Se elimina el dominio productivo fijo. El token se codifica como un segmento
  de ruta. Se conserva la respuesta Axios y no se agrega un org por defecto.
- game.getGamesTypeSlot: GET {API_KS}/integrations/games/types, conservando
  cat=slot, type=wb y client=CLIENT_ID. No se cambia el identificador usado.
- u_user.generateSignatureToOrderPayIn: POST
  {API_KS}/integrations/wallet/nxpay/signature. Conserva payload, importe,
  Content-Type, x-token y X-Client-Code. La libreria no modifica ni firma
  el contenido, no agrega reintentos y no sustituye identidad por Bearer.

API_WALLET y API_GAMES_NODE dejan de usarse en estos metodos. Una API_KS
ausente o invalida produce error; no se consulta otro servicio o entorno.

## Contratos backend y despliegue

Las tres rutas ya existen en lobby-bff. Paymethods conserva NecoService y el
catalogo conserva UniversalAPI. Nexo reenvia a
/webhooks/payment/nxpay/signature sin cambiar la logica del wallet.

Se configura frontend-proxy.wallet-base-url en lobby-bff:

- Produccion: http://wallet-service-wr.
- Desarrollo: http://wallet-service.

Los nombres corresponden a los workflows del monorepo y el puerto HTTP 80
de sus Services. Se reemplaza el default :8082 para esos despliegues, sin
cambiar el default del codigo para otros entornos. Verificar los destinos
efectivos al desplegar; no se consulto el cluster.

Desplegar primero la configuracion del BFF. Despues actualizar la dependencia
de la libreria en cada frontend y reconstruirlo. No se actualizaron dependencias
de los frontends ni se modificaron servicios de pagos en este trabajo.

Betbuq guest sigue pendiente de una ruta backend propia. Digitain, APIs ya
dirigidas al BFF, SDK, iframes, assets y cargas prefirmadas permanecen intactos.

## Pruebas locales

    node --test tests/guestSportbookUrl.test.js tests/gameLaunchRoutes.test.js tests/bffOperations.test.js

Pruebas HTTP loopback con metodos reales de la libreria y datos ficticios,
sin BD, pagos reales ni proveedores. FrontendWalletProxyContractTest verifica
en lobby-bff la ruta MVC, forwarding de Nexo, fallos sin retry, rechazo de
entradas invalidas y contrato de paymethods con Neco mockeado. No arranca
Spring ni datasources. No se ejecuta la suite completa de produccion.

Desde lobby-bff, ejecucion aislada reproducible del contrato existente:

    .\gradlew.bat -I test-support/wallet-contract-tests.init.gradle test --tests net.universalsoft.lobbybff.proxy.FrontendWalletProxyContractTest bootJar --console=plain

El build Rollup completo sigue bloqueado por el problema CSS documentado
en online-bff-launch.md, reproducido tambien con los fuentes originales.
