<script>
  import { createEventDispatcher, onDestroy, onMount } from "svelte";
  import ScreenGamesCmsWager from "../modals/ScreenGamesCmsWager.svelte";
  import ut from '../../js/util';
  import backend from '../../js/server'


  export let userState;
  export let active_view
  export let user;
  export let options;
  export let loginModalOpen;
  export let GAMEAPI_URL;
  export let GAME_JAVA_API_URL;
  export let lang = 'es';
  export let CLIENT_CODE;
  export let clientCode;
  /** Si true: Prematch/Live por postMessage sin recargar iframe solo para betsw3 */
  export let usePostMessageSportViewBetsw3 = false;

  const dispatch = createEventDispatcher();

  let sportbookskin = localStorage.getItem("sportbookversion") || "";
  console.log(user,"sportbook");

  

  let sportbookGameUrl = '';
  let readyDispatched = false;
  let guestLaunchResponse = null;
  let authenticatedLaunchResponse = null;
  let cmsWagerLaunchOptions = null;
  let guestLaunchError = "";
  let mode = ut.isMobile() ? "mb" : "wb";
  let page = active_view == "sportbooklive" ? "live" : "sport";
  let internalPage = active_view == "sportbooklive" ? "live" : "preMatch"

  const GUEST_LAUNCH_IFRAME_URL = "iframe_url";
  const GUEST_LAUNCH_CMSWAGER = "cmswager_bootstrap";
  const GUEST_LAUNCH_HOSTED_VIEW_URL = "hosted_view_url";

  const edg_id = "8042022_digitain";
  const wt_id = "wintech_gaming";
  const nvb_id = "novusbet";
  const bbq_id = "sport-betbuq";
  const pnc_id = "902-pinnacle";
  const bw3_id = "betsw3_2024";
  const bw3_v2_id = "betsw3_v2";
  const panda_id = "1_SBO_1053_ThirdPartySportsBook";
  const AFB_id = "0_SBO_1015_ThirdPartySportsBook";
  const frst_id = "first_2024";
  const cmsw_id = "sportbook_cmsw";
  //const guestURLbetw3 = "https://sports.data-studio.life/#/?target=hipicasbabieca-86224-integration&token=123456789";
  //const guestURLbetw3Live = "https://sports.data-studio.life/#/live_ecuabets?target=hipicasbabieca-86224-integration&token=123456789";
  
  const guestURLbetw3bt1Live="https://sports.jcasino.live/#/live_ecuabets/?target=betsson1-86224-integration&token=123456789"
  const guestURLbetw3bt1="https://sports.jcasino.live/#/?target=betsson1-86224-integration&token=123456789"
  const guestURLbetw3GWLive="https://sports.jcasino.live/?target=86224&name=betsson3#/?target=betsson3-86224-integration&view=live"
  const guestURLbetw3GW="https://sports.jcasino.live/?target=86224&name=betsson3#/?target=betsson3-86224-integration&view=prematch"
  const guestURLbetw3LJ = "https://sports2.sw3data.com/?target=86224&name=betsamerica#/live_ecuabets/?target=betsamerica-86224-integration&token=123456789"
  const guestURLbetw3LJPNBO = "https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6b0dbfc2c573936bd243b7df&platformUrl=https%3A%2F%2Fplaynova_online_bob.club&url=playnova_online.club_bob#/overview"
  const guestURLbetw3LJPNEC = "https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6b0dbfc2c573936bd243b7df&platformUrl=https%3A%2F%2Fplaynova_online_bob.club&url=playnova_online.club_bob#/overview"
  const guestURLbetw3LJPNCO = "https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6b0dbfc2c573936bd243b7df&platformUrl=https%3A%2F%2Fplaynova_online_bob.club&url=playnova_online.club_bob#/overview"
  const guestURLbetw3LJLive ="https://sports2.sw3data.com/?target=86224&name=betsamerica#/?target=betsamerica-86224-integration&token=123456789"
  const guestURLbetw3PRLS = "https://sports.jcasino.live/?target=86224&name=parleysport#/?target=parleysport-86224-integration&token=123456789";
  const guestURLbetw3 = "https://sports2.sw3data.com/?target=86224&name=win365us#/?target=win365us-86224-integration&token=123456789";
  const guestURLbetw3LivePRLS = "https://sports.jcasino.live/?target=86224&name=parleysport#/live_ecuabets/?target=parleysport-86224-integration&token=123456789";
  const guestURLbetw3Live = "https://sports2.sw3data.com/?target=86224&name=win365us#/?target=win365us-86224-integration&token=123456789&view=live";
  const guestURLbetw3LAUS = "https://sports2.sw3data.com/?target=86224&name=latinsport21#/?target=latinsport21-86224-integration&token=123456789";
  const guestURLbetw3LAUSlive = "https://sports2.sw3data.com/?target=86224&name=latinsport21#/live_ecuabets/?target=latinsport21-86224-integration&token=123456789"
  const guestURLbetw3GBPE = "https://sports2.sw3data.com/?target=86224&name=ganabet365#/?target=ganabet365-86224-integration&token=123456789"
  const guestURLbetw3GBPELive = "https://sports2.sw3data.com/?target=86224&name=ganabet365#/?target=ganabet365-86224-integration&token=123456789&view=live"
  const guestURLbetwBPEN = "https://sports2.sw3data.com/#/?target=win365-86224-integration&token=123456789"
  const guestURLbetwBPENLive = "https://sports2.sw3data.com/#/?target=win365-86224-integration&token=123456789&view=live"
  const guestURLbetw3BTCO = "https://sports2.sw3data.com/#/?target=win365-86224-integration&token=123456789"
  const guestURLbetw3BTCOLive = "https://sports2.sw3data.com/#/?target=win365-86224-integration&token=123456789&view=live"
  const guestURLbetw3XLIV = "https://sports2.sw3data.com/?target=86224&name=xlive365#/?target=xlive365-86224-integration&token=123456789"
  const guestURLbetw3XLIVLive = "https://sports2.sw3data.com/?target=86224&name=xlive365#/?target=xlive365-86224-integration&view=live&token=123456789"
  const guestURLbetw3XLIVLiveSKIN2 = "https://sports2.sw3data.com/?target=86224&name=xlivev2#/?target=xlivev2-86224-integration&token=123456789"
  const guestURLbetw3BTAR = "https://sports2.sw3data.com/?target=86224&name=win365ar#/?target=win365ar-86224-integration"
  const guestURLbetw3BTARLive = "https://sports2.sw3data.com/?target=86224&name=win365ar#/?target=win365ar-86224-integration&view=live"
  const guestURLbetw3BPEC = "https://sports2.sw3data.com/?target=86224&name=win365ec#/?target=win365ec-86224-integration"
  const guestURLbetw3BPECLive = "https://sports2.sw3data.com/?target=86224&name=win365ec#/?target=win365ec-86224-integration&view=live"
  const guestURLbetw3GBEC = "https://sports2.sw3data.com/?target=86224&name=ganabet365ec#/?target=ganabet365ec-86224-integration"
  const guestURLbetw3GBECLive ="https://sports2.sw3data.com/?target=86224&name=ganabet365ec#/?target=ganabet365ec-86224-integration&view=live"
  const guestURLacpe1 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail1_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e5a8bda1906f6e6a996&userMode=retail"
  const guestURLacpeLive1 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail1_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e5a8bda1906f6e6a996&userMode=retail&view=live"
  const guestURLacec1 ="https://sports-frontend.data-studio.life/?platformId=6a7f35c28bda1906f6e6a992&template=retail1_premium#/?platformId=6a7f35c28bda1906f6e6a992&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f37a58bda1906f6e6a994&userMode=retail"
  const guestURLacecLive1 ="https://sports-frontend.data-studio.life/?platformId=6a7f35c28bda1906f6e6a992&template=retail1_premium#/?platformId=6a7f35c28bda1906f6e6a992&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f37a58bda1906f6e6a994&userMode=retail&view=live"
  const guestURLacpe2 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail2_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e738bda1906f6e6a997&userMode=retail"
  const guestURLacpeLive2 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail2_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e738bda1906f6e6a997&userMode=retail&view=live"
  const guestURLacec2 ="https://sports-frontend.data-studio.life/?platformId=6a7f35c28bda1906f6e6a992&template=retail2_premium#/?platformId=6a7f35c28bda1906f6e6a992&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f37b48bda1906f6e6a995&userMode=retail"
  const guestURLacecLive2 ="https://sports-frontend.data-studio.life/?platformId=6a7f35c28bda1906f6e6a992&template=retail2_premium#/?platformId=6a7f35c28bda1906f6e6a992&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f37b48bda1906f6e6a995&userMode=retail&view=live"
  const guestURLacpb1 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail1_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e5a8bda1906f6e6a996&userMode=retail"
  const guestURLacpbLive1 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail1_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e5a8bda1906f6e6a996&userMode=retail&view=live"
  const guestURLacpb2 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail2_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e738bda1906f6e6a997&userMode=retail"
  const guestURLacpbLive2 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail2_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e738bda1906f6e6a997&userMode=retail&view=live"
  
  const guestURLacbb1 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail1_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e5a8bda1906f6e6a996&userMode=retail"
  const guestURLacbbLive1 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail1_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e5a8bda1906f6e6a996&view=live&userMode=retail"
  const guestURLacbb2 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail2_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e738bda1906f6e6a997&userMode=retail"
  const guestURLacbbLive2 ="https://sports-frontend.data-studio.life/?platformId=6a7f36588bda1906f6e6a993&template=retail2_premium#/?platformId=6a7f36588bda1906f6e6a993&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6a7f3e738bda1906f6e6a997&view=live&userMode=retail"

  const guestURLgbpp1 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail1_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468a411cdcce2f3a13c5a&userMode=retail"
  const guestURLgbppLive1 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail1_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468a411cdcce2f3a13c5a&view=live&userMode=retail"
  const guestURLgbpp2 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail2_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468b611cdcce2f3a13c5b&userMode=retail"
  const guestURLgbppLive2 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail2_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468b611cdcce2f3a13c5b&view=live&userMode=retail"

  const guestURLgbeu1 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail1_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468a411cdcce2f3a13c5a&userMode=retail"
  const guestURLgbeuLive1 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail1_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468a411cdcce2f3a13c5a&view=live&userMode=retail"
  const guestURLgbeu2 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail2_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468b611cdcce2f3a13c5b&userMode=retail"
  const guestURLgbeuLive2 ="https://sports-frontend.data-studio.life/?platformId=6aa4683611cdcce2f3a13c58&template=retail2_premium#/?platformId=6aa4683611cdcce2f3a13c58&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aa468b611cdcce2f3a13c5b&view=live&userMode=retail"

  const guestURLdtpp1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&userMode=retail"
  const guestURLdtppLive1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&view=live&userMode=retail"
  const guestURLdtpp2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&userMode=retail"
  const guestURLdtppLive2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&view=live&userMode=retail"
  const guestURLdtpp3 ="https://cdn-img.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fec.deportetotal.bet&url=deportetotal.bet#/overview?playerToken=&playerId=&userMode=retail"
  const guestURLdtppLive3 ="https://cdn-img.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fec.deportetotal.bet&url=deportetotal.bet#/live?playerToken=&playerId=&userMode=retail"

  const guestURLlaeu471 ="https://sports-frontend.data-studio.life/?platformId=6ad67b07fc190bef8cb2b846&template=retail1_premium#/?platformId=6ad67b07fc190bef8cb2b846&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6ad67bd3fc190bef8cb2b847&userMode=retail"
  const guestURLlaeu47Live1 ="https://sports-frontend.data-studio.life/?platformId=6ad67b07fc190bef8cb2b846&template=retail1_premium#/?platformId=6ad67b07fc190bef8cb2b846&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6ad67bd3fc190bef8cb2b847&view=live&userMode=retail"
  const guestURLlaeu472 ="https://sports-frontend.data-studio.life/?platformId=6ad67b07fc190bef8cb2b846&template=retail2_premium#/?platformId=6ad67b07fc190bef8cb2b846&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6ad67be9fc190bef8cb2b848&userMode=retail"
  const guestURLlaeu47Live2 ="https://sports-frontend.data-studio.life/?platformId=6ad67b07fc190bef8cb2b846&template=retail2_premium#/?platformId=6ad67b07fc190bef8cb2b846&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6ad67be9fc190bef8cb2b848&view=live&userMode=retail"
  const guestURLlaeu473 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6af4c4d1df2b76b76ef79b12&platformUrl=https%3A%2F%2Flatinosport.bet&url=latinosport.bet#/overview"
  const guestURLlaeu47Live3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6af4c4d1df2b76b76ef79b12&platformUrl=https%3A%2F%2Flatinosport.bet&url=latinosport.bet#/live"
 

  const guestURLdteu1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&userMode=retail"
  const guestURLdteuLive1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&view=live&userMode=retail"
  const guestURLdteu2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&userMode=retail"
  const guestURLdteuLive2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&view=live&userMode=retail"
  const guestURLdteu3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fec.deportetotal.bet&url=deportetotal.bet#/overview?playerToken=&playerId=&userMode=retail"
  const guestURLdteuLive3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fec.deportetotal.bet&url=deportetotal.bet#/live?playerToken=&playerId=&userMode=retail"

  const guestURLdecc1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&userMode=retail"
  const guestURLdeccLive1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&view=live&userMode=retail"
  const guestURLdecc2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&userMode=retail"
  const guestURLdecc3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fco.deportetotal.bet&url=deportetotal.bet#/overview?playerToken=&playerId=&userMode=retail"
  const guestURLdeccLive2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&view=live&userMode=retail"
  const guestURLdeccLive3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fco.deportetotal.bet&url=deportetotal.bet#/live?playerToken=&playerId=&userMode=retail"

  const guestURLdemm1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&userMode=retail"
  const guestURLdemmLive1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&view=live&userMode=retail"
  const guestURLdemm2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&userMode=retail"
  const guestURLdemmLive2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&view=live&userMode=retail"
  const guestURLdemm3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fmxn.deportetotal.bet&url=mxn.deportetotal.bet#/overview"
  const guestURLdemmLive3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fmxn.deportetotal.bet&url=mxn.deportetotal.bet#/live"

  const guestURLDEDD411 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&userMode=retail"
  const guestURLDEDD41Live1 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail1_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a6ac3f618cc17c3f62f&view=live&userMode=retail"
  const guestURLDEDD412 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&userMode=retail"
  const guestURLDEDD41Live2 ="https://sports-frontend.data-studio.life/?platformId=6aba69b1c3f618cc17c3f62d&template=retail2_premium#/?platformId=6aba69b1c3f618cc17c3f62d&playerToken=&playerId=&userId=6a751396fe02c88d2ac8568f&language=es&platformSkinId=6aba6a7ec3f618cc17c3f630&view=live&userMode=retail"
  const guestURLDEDD413 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fec.deportetotal.bet&url=deportetotal.bet#/overview?playerToken=&playerId=&userMode=retail"
  const guestURLDEDD41Live3 ="https://biahosted.online/altenar_login.html?v=20260422-streaming-login-guard-inline&platformId=6adbbc5d43044376a5c402a5&platformUrl=https%3A%2F%2Fec.deportetotal.bet&url=deportetotal.bet#/live?playerToken=&playerId=&userMode=retail"

  const guestURLpinnacle = "https://wngcxtx.oreo88.com/en/standard/home";
  const guestURLdigtain = `${GAMEAPI_URL}/e-digtain/init?t=-&gameid=${edg_id}&m=${mode}&skin=generic&`;
  const guestURLBBQ = `${GAME_JAVA_API_URL}/betbuq/opengame?gameid=${bbq_id}&m=${mode}`;
  const baseUrlWintech ='https://betslip.sportsapi.la/mainbk/betslip';
  const baseUrlNovusbet = `https://www.3p.latinsport21.net/${page}?lang=es-ES`;
  const baseUrlWin365 = `https://prod20370-154306407.freethrow777.com`;
  const baseUrlWin365Cl = `https://prod20370-161018313.freethrow777.com`;
  const baseUrlWin365Mx = `https://prod20370-170517448.freethrow777.com`;
  const baseUrlGanawin = `https://prod20370-169234874.freethrow777.com`;
  // const baseUrlGanabet365 = `https://prod20370-169327015.freethrow777.com`;
  const baseUrlParyajKebek = `https://prod20370-171305761.freethrow777.com`;
  const baseUrlBets286 = `https://prod20370-184927999.freethrow777.com`;
  const baseUrlUniversalRaceURVE = `https://prod20370-186229048.freethrow777.com/`;
  const baseUrlWinproxWINP = `https://prod20370-189834269.442hattrick.com/`;
  const baseUrlEcuFlexBetFBET ='https://prod20370-189834999.442hattrick.com/';
  const baseUrlEcuFlexBetFBMM ='https://prod20370-189834999.442hattrick.com/';
  const baseUrlEcuFlexBetMBET ='https://prod20370-191367006.freethrow777.com';

  const baseUrlHipicasBabiecaHBCO = 'https://prod20370-201498456.freethrow777.com';
  const baseUrlHipicasBabiecaHBVE = 'https://prod20370-201498755.freethrow777.com';
  const baseUrlBetSwingBWDA = 'https://prod20370-201479896.freethrow777.com';
  const baseUrlBetSwingBTSW = 'https://prod20370-201497598.freethrow777.com';

  const games = {
    'digtain':{
      provider: "edg",
      brand: "Digtain Sports Book",
      gameid: edg_id,
      mode,
    },
    'bbq':{
      provider: "plq",
      brand: "BetBuq",
      gameid: bbq_id,
      mode,
    },
    'wintech':{
      gameid: wt_id,
      provider: "wt",
      brand: "WinTech",
      mode,
      page:active_view
    },
    'novusbet':{
      gameid: nvb_id,
      provider: "nvb",
      brand: "Novus Bet",
      mode
    },
    'pinnacle':{
      gameid: pnc_id,
      provider: "pnc",
      brand: "Pinnacle",
      mode,
      id: 124761
    },
    'BetW3':{
      gameid: bw3_id,
      provider: "betsw3",
      brand: "BETSW3",
      mode,
      id: 125072
    },
    'PandaSport':{
      gameid: panda_id,
      provider: "sbobet",
      brand: "PANDASPORTS",
      mode,
      id: 21401
    },
    'AFBsports' : {
      gameid: AFB_id,
      provider: "sbobet",
      brand: "AFB SPORTS",
      mode,
      id: 18500
    },
    'first':{
      gameid: frst_id,
      provider: "first",
      brand: "FIRST",
      mode,
      id:93326
    }
  }

  const isBetsw3GameId = (gameid) => [bw3_id, bw3_v2_id].includes(gameid);
  const getBetsw3Game = () => ({
    ...games.BetW3,
    gameid: isBetsw3GameId(options?.gameid) ? options.gameid : games.BetW3.gameid,
  });
  const betsw3GuestUrlsByClient = {
    BUSD: { live: guestURLbetw3Live, default: guestURLbetw3 },
    BPEN: { live: guestURLbetwBPENLive, default: guestURLbetwBPEN },
    GAWN: { live: guestURLbetw3GWLive, default: guestURLbetw3GW },
    LAUS: { live: guestURLbetw3LAUSlive, default: guestURLbetw3LAUS },
    PRLS: { live: guestURLbetw3bt1Live, default: guestURLbetw3bt1 },
    GBPE: { live: guestURLbetw3GBPELive, default: guestURLbetw3GBPE },
    BTCO: { live: guestURLbetw3BTCOLive, default: guestURLbetw3BTCO },
    BTAR: { live: guestURLbetw3BTARLive, default: guestURLbetw3BTAR },
    BPEC: { live: guestURLbetw3BPECLive, default: guestURLbetw3BPEC },
    GBEC: { live: guestURLbetw3GBECLive, default: guestURLbetw3GBEC },
  };
  const betsw3V2GuestUrlsByClient = {
    ACPE: {
      "1": { live: guestURLacpeLive1, default: guestURLacpe1 },
      "2": { live: guestURLacpeLive2, default: guestURLacpe2 },
    },
    ACEC: {
      "1": { live: guestURLacecLive1, default: guestURLacec1 },
      "2": { live: guestURLacecLive2, default: guestURLacec2 },
    },
    ACPB: {
      "1": { live: guestURLacpbLive1, default: guestURLacpb1 },
      "2": { live: guestURLacpbLive2, default: guestURLacpb2 },
    },
    ACBB: {
      "1": { live: guestURLacbbLive1, default: guestURLacbb1 },
      "2": { live: guestURLacbbLive2, default: guestURLacbb2 },
    },
    GBPP: {
      "1": { live: guestURLgbppLive1, default: guestURLgbpp1 },
      "2": { live: guestURLgbppLive2, default: guestURLgbpp2 },
    },
    GBEU: {
      "1": { live: guestURLgbeuLive1, default: guestURLgbeu1 },
      "2": { live: guestURLgbeuLive2, default: guestURLgbeu2 },
    },
    DTPP: {
      "1": { live: guestURLdtppLive1, default: guestURLdtpp1 },
      "2": { live: guestURLdtppLive2, default: guestURLdtpp2 },
      "3": { live: guestURLdtppLive3, default: guestURLdtpp3 },
    },
    LAEU47: {
      "1": { live: guestURLlaeu47Live1, default: guestURLlaeu471 },
      "2": { live: guestURLlaeu47Live2, default: guestURLlaeu472 },
      "3": { live: guestURLlaeu47Live3, default: guestURLlaeu473 },
    },
    DEEU37: {
      "1": { live: guestURLdteuLive1, default: guestURLdteu1 },
      "2": { live: guestURLdteuLive2, default: guestURLdteu2 },
      "3": { live: guestURLdteuLive3, default: guestURLdteu3 },
    },
    DECC35: {
      "1": { live: guestURLdeccLive1, default: guestURLdecc1 },
      "2": { live: guestURLdeccLive2, default: guestURLdecc2 },
      "3": { live: guestURLdeccLive3, default: guestURLdecc3 },
    },
    DEMM36: {
      "1": { live: guestURLdemmLive1, default: guestURLdemm1 },
      "2": { live: guestURLdemmLive2, default: guestURLdemm2 },
      "3": { live: guestURLdemmLive3, default: guestURLdemm3 }
    },
    DEDD41:{
      "1": { live: guestURLDEDD41Live1, default: guestURLDEDD411 },
      "2": { live: guestURLDEDD41Live2, default: guestURLDEDD412 },
      "3": { live: guestURLDEDD41Live3, default: guestURLDEDD413 },
    }
  };
  const resolveBetsw3GuestUrl = (gameid, clientCode, view, skin) => {
    const normalizedClientCode = String(clientCode ?? "").trim().toUpperCase();
    const isLiveView = view == "sportbooklive";
    const normalizedSkin = ["1", "2", "3"].includes(String(skin ?? "").trim())
      ? String(skin).trim()
      : "1";

    if (normalizedClientCode == "XLIV" && normalizedSkin == "2") {
      return guestURLbetw3XLIVLiveSKIN2;
    }

    // Prioriza el mapping V2 del cliente (por skin) si existe, sin depender del gameid,
    // para que clientes tipo ACBB/ACPE/ACEC/ACPB usen siempre su URL correcta.
    const v2Entry =
      betsw3V2GuestUrlsByClient[normalizedClientCode]?.[normalizedSkin];
    if (v2Entry) {
      return isLiveView ? v2Entry.live : v2Entry.default;
    }

    const legacyEntry = betsw3GuestUrlsByClient[normalizedClientCode];
    if (legacyEntry) {
      return isLiveView ? legacyEntry.live : legacyEntry.default;
    }

    if (normalizedClientCode == "XLIV") {
      return isLiveView ? guestURLbetw3XLIVLive : guestURLbetw3XLIV;
    }
    if(clientCode && clientCode == "PNBO") {
      return  guestURLbetw3LJPNBO ;
    }
    else if(clientCode && clientCode == "PNEC") {
      return  guestURLbetw3LJPNEC ;
    }
    else if(clientCode && clientCode == "PNCO") {
      return  guestURLbetw3LJPNCO ;
    }

    return isLiveView ? guestURLbetw3LJ : guestURLbetw3LJLive;
  };
  
  onMount(()=>{
    console.log("lang", lang)
    window.addEventListener("message", receiveMessage, false);
    console.log("receiveMessage:", receiveMessage);
  });

  let sportbookIframeEl = null;
  /** Evita postMessage duplicado y el sync justo tras el primer load. */
  let lastPostedBetsw3View = '';
  /** Solo relanza el iframe cuando cambian deps reales (no active_view en modo postMessage). */
  let lastLaunchKey = '';

  function getBetsw3ViewFromActive() {
    return active_view === "sportbooklive" ? "live" : "prematch";
  }

  function getLaunchKey() {
    return [
      options?.gameid || "",
      userState || "",
      CLIENT_CODE || "",
      clientCode || "",
      sportbookskin || "",
      options?.gameToken || "",
      // En postMessage, Prematch/Live NO forman parte del launch.
      usePostMessageSportViewBetsw3 ? "" : (active_view || ""),
    ].join("|");
  }

  /**
   * Cambia Prematch/Live dentro del iframe Betsw3 sin reiniciar la URL.
   * @param {"live" | "prematch"} view
   */
  function changeBetsw3View(view) {
    const win = sportbookIframeEl?.contentWindow;
    if (!win) return;
    win.postMessage({ action: "change_view", view }, "*");
  }

  // Primera carga / relanzamientos reales (token, login, gameid, skin…).
  $: if (options?.gameid) {
    options?.gameid;
    userState;
    CLIENT_CODE;
    clientCode;
    sportbookskin;
    options?.gameToken;
    usePostMessageSportViewBetsw3;
    if (!usePostMessageSportViewBetsw3) active_view;

    const key = getLaunchKey();
    if (key !== lastLaunchKey) {
      lastLaunchKey = key;
      openSport();
    }
  }

  // Solo Betsw3 + flag: cambio de vista sin reload (después del primer ready).
  $: if (
    usePostMessageSportViewBetsw3 &&
    isBetsw3GameId(options?.gameid) &&
    sportbookGameUrl &&
    readyDispatched
  ) {
    active_view;
    const view = getBetsw3ViewFromActive();
    if (view !== lastPostedBetsw3View) {
      const isFirstSync = lastPostedBetsw3View === "";
      lastPostedBetsw3View = view;
      if (!isFirstSync) changeBetsw3View(view);
    }
  }

  const receiveMessage = (event) => {
    if (event.data == "onNologinBet") {
      loginModalOpen = true;
      
    }
    console.log("estado:", loginModalOpen);
  };

  async function openSport() {
    console.log(" OPEN SPORT");
    guestLaunchError = "";
    guestLaunchResponse = null;
    authenticatedLaunchResponse = null;
    cmsWagerLaunchOptions = null;
    readyDispatched = false;
    lastPostedBetsw3View = "";
    sportbookGameUrl = '';

    const isCmsWagerSportbook = options?.gameid == cmsw_id;

    if (isCmsWagerSportbook) {
      if (userState == "loggedIn") {
        const isAuthenticatedLaunchHandled = await openAuthenticatedSportbook();
        if (isAuthenticatedLaunchHandled) {
          return;
        }
      }

      if (userState != "loggedIn") {
        const isGuestLaunchHandled = await openGuestSportbook();
        if (isGuestLaunchHandled) {
          return;
        }
      }
    }

    if (options.gameid == edg_id)openDigtain();
    else if (options.gameid == wt_id) openWintech();
    else if (options.gameid == nvb_id) openNovusbet();
    else if (options.gameid == bbq_id) openBBQ();
    else if (options.gameid == pnc_id) openPinnacle();
    else if (isBetsw3GameId(options.gameid)) openBetsW3();
    else if (options.gameid == frst_id) openFirst();
    else if (options.gameid == cmsw_id) openCmsWager();
  }

  async function openCmsWager() {
    sportbookGameUrl = "";
    cmsWagerLaunchOptions = {
      sessionToken: user?.aggregator_token || user?.agregatorToken,
      gameId: options?.gameid || cmsw_id,
      mode,
    };
  }

  function handleCmsWagerTerminalEvent(event) {
    if (!event?.detail?.type) return;
    dispatch("terminalEvent", event.detail);
  }

  async function openGuestSportbook() {
    console.log("GUEST LAUNCH START");
    try {
      const response = await backend.game.openGuestSportbook({
        clientCode: clientCode || CLIENT_CODE,
        sportView: active_view == "sportbooklive" ? "live" : "sport",
        lang,
        mode,
        device: ut.isMobile() ? "mobile" : "desktop",
      });
      console.log("GUEST LAUNCH RESPONSE");
      if (!response?.success || !response?.launchType) {
        throw new Error(response?.message || "Invalid guest sportbook response");
      }

      guestLaunchResponse = response;

      if (
        response.launchType == GUEST_LAUNCH_IFRAME_URL ||
        response.launchType == GUEST_LAUNCH_HOSTED_VIEW_URL
      ) {
        sportbookGameUrl = response?.payload?.url || "";
        return !!sportbookGameUrl;
      }

      if (response.launchType == GUEST_LAUNCH_CMSWAGER) {
        sportbookGameUrl = "";
        return true;
      }

      throw new Error(`Unsupported guest launch type: ${response.launchType}`);
    } catch (error) {
      guestLaunchResponse = null;
      guestLaunchError = error?.message || "Guest sportbook launch failed";
      console.log("Guest sportbook fallback", error);
      return false;
    }
  }

  async function openAuthenticatedSportbook() {
    console.log("AUTH LAUNCH START");
    try {
      const sessionToken = options?.gameToken;
      if (!sessionToken) {
        return false;
      }

      const response = await backend.game.openAuthenticatedSportbook(GAMEAPI_URL, {
        sessionToken,
        sportView: active_view == "sportbooklive" ? "live" : "sport",
        lang,
        mode,
      });

      if (!response?.success || !response?.launchType) {
        throw new Error(response?.message || "Invalid authenticated sportbook response");
      }

      authenticatedLaunchResponse = response;

      if (
        response.launchType == GUEST_LAUNCH_IFRAME_URL ||
        response.launchType == GUEST_LAUNCH_HOSTED_VIEW_URL
      ) {
        sportbookGameUrl = response?.payload?.url || "";
        return !!sportbookGameUrl;
      }

      if (response.launchType == GUEST_LAUNCH_CMSWAGER) {
        sportbookGameUrl = "";
        // ready lo emite ScreenGamesCmsWager (iframe onload o fin de bootstrap)
        return true;
      }

      throw new Error(`Unsupported authenticated launch type: ${response.launchType}`);
    } catch (error) {
      authenticatedLaunchResponse = null;
      console.log("Authenticated sportbook fallback", error);
      return false;
    }
  }

  const openFirst = async () => { 
    let url;
    try {
      if (userState == "loggedIn"){
        url = ut.getGameURL(GAMEAPI_URL, games.first, options.gameToken)
        const data = await backend.game.getURL(url+"&r=url");
        url = data.url
      // }else if (CLIENT_CODE == 'BPEN'){
      //   url = baseUrlWin365;
      }
      else if (CLIENT_CODE == 'BTCL') url =baseUrlWin365Cl;
      else if (CLIENT_CODE == 'GAWN' ) url =baseUrlGanawin
      // }else if (CLIENT_CODE == 'GBPE'){
      //   url =baseUrlGanabet365
      else if (CLIENT_CODE == 'BTMX') url =baseUrlWin365Mx
      else if (CLIENT_CODE == 'PJKB') url =baseUrlParyajKebek
      else if (CLIENT_CODE == 'BDOS') url =baseUrlBets286
      else if (CLIENT_CODE == 'URVE') url =baseUrlUniversalRaceURVE
      else if (CLIENT_CODE == 'WINP') url =baseUrlWinproxWINP
      else if (CLIENT_CODE == 'FBET') url =baseUrlEcuFlexBetFBET
      else if (CLIENT_CODE == 'FBMM') url =baseUrlEcuFlexBetFBMM
      else if (CLIENT_CODE == 'MBET') url =baseUrlEcuFlexBetMBET
      else if (CLIENT_CODE == 'BWDA') url =baseUrlBetSwingBWDA
      else if (CLIENT_CODE == 'HBVE') url =baseUrlHipicasBabiecaHBVE
      else if (CLIENT_CODE == 'HBCO') url =baseUrlHipicasBabiecaHBCO
      else if (CLIENT_CODE == 'BTSW') url =baseUrlBetSwingBTSW
      else url = baseUrlGanawin
      sportbookGameUrl = url;
    } catch (error) {
      console.log("Sportbook Error",error);
    }
    console.log("CLIENT_CODE",CLIENT_CODE)
  }

  const openPinnacle = async () => { 
    let url =userState == "loggedIn"? ut.getGameURLTest(GAMEAPI_URL, games.pinnacle, options.gameToken) : guestURLpinnacle;
    if (userState == "loggedIn"){
      url += active_view == "sportbooklive" ? "&sport_view=" : "&sport_view=sports";
      url += `&lang=${lang}&r=url`;
      const {data} = await backend.game.getURL(url);
      url = data.url
    }
    sportbookGameUrl = url;
  }
function RESELLER (params) {
  console.log("RESELLER enviando");
  
}
  const openBetsW3 = async () => { 
    let url;
    if (userState == "loggedIn") {
       // Skin por defecto para DECC35 y DEEU37
      if (
        (CLIENT_CODE == "DECC35" || CLIENT_CODE == "DEEU37") &&
        (!sportbookskin || sportbookskin == "")
      ) {
        sportbookskin = "3";
      }
      url = ut.getGameURL(GAMEAPI_URL, getBetsw3Game(), options.gameToken); 
      url += active_view == "sportbooklive" ? "&sport_view=live" : "&sport_view=sport";
      url += `&lang=${lang}&r=url`;

      sportbookskin?url += `&skin=${sportbookskin}`: ""; // just for xlive365
      let data;
      if (clientCode === 'JU02') {
            data = await backend.game.getURLDemo(url);
          } else {
            data = await backend.game.getURL(url);
      }
      url = data.url;      
    } else  {
      if(CLIENT_CODE == "DECC35" || CLIENT_CODE == 'DEEU37' ) sportbookskin = "3";
      console.log("CLIENT_CODE", CLIENT_CODE, "sportbookskin", sportbookskin);
      url = resolveBetsw3GuestUrl(options?.gameid, CLIENT_CODE, active_view,  );
      if (CLIENT_CODE == "PRLS") RESELLER();
      console.log("url",url);
      
    }
    console.log("Sportbook", url);
    sportbookGameUrl = url;
  }

  const openBBQ = async () => { 
    let url =userState == "loggedIn"? ut.getGameURL(GAMEAPI_URL, games.bbq, options.gameToken) : guestURLBBQ;
    url += active_view == "sportbooklive" ? "&page=live" : "&page=sport";
    url += `&lang=${lang}&r=url`;
    const {data} = await backend.game.getURL(url);
    url = data.url 
    sportbookGameUrl = url;
  }

  const openDigtain = async () => {
    let url =userState == "loggedIn"? ut.getGameURL(GAMEAPI_URL, games.digtain, options.gameToken) : guestURLdigtain;
    url += active_view == "sportbooklive" ? "&currentgame=live" : "&currentgame=PreMatch";
    url += `&lang=${lang}`;
    console.log("openDigtainOptions", options);
    if(options.eventInfo){
      const eventInfo=JSON.stringify(mode == "wb"?options.eventInfo:options.eventInfo.Id);
      url += "&eventInfo=" +eventInfo;
    }
    sportbookGameUrl = url;
    console.log("url", sportbookGameUrl);
    
  };

  const openWintech = async () => {
    let url = userState == "loggedIn"? ut.getGameURL(GAMEAPI_URL, games.wintech, options.gameToken) : baseUrlWintech;
    url += active_view == "sportbooklive" ? "&currentgame=live" : "";
    if (userState == "loggedIn"){
      const {data} = await backend.game.getURL(url);
      url = data.url
    }
   sportbookGameUrl = url;
  };

  const openNovusbet = async () => {
    let url = userState == "loggedIn"? ut.getGameURL(GAMEAPI_URL, games.novusbet, options.gameToken) : baseUrlNovusbet;
    url += active_view == "sportbooklive" ? "&page=live" : "&page=sport";
    if (userState == "loggedIn"){
      const data = await backend.game.getURL(url);
      url = data.url
      console.log("urlNovus", url);
    }
    sportbookGameUrl = url;
    console.log("urlNovus", sportbookGameUrl);
  };
  
  // Avisa al padre cuando la URL del iframe ya está lista.
  function onIframeLoad() {
    readyDispatched = true;
    dispatch('ready');
  }
  
  onDestroy(async () => {
    if (user?.agregatorToken) {
      let {data} = await backend.users.getBalance(user.agregatorToken);
      user.balance = data.balance;
    }
    document.body.style.overflow="scroll";
  });
</script>

{#if authenticatedLaunchResponse?.launchType == GUEST_LAUNCH_CMSWAGER}
  <ScreenGamesCmsWager
    open={true}
    platform={authenticatedLaunchResponse?.provider || "cmswager"}
    options_launch={{}}
    launchDescriptor={authenticatedLaunchResponse}
    updateBalance={() => {}}
    on:terminalEvent={handleCmsWagerTerminalEvent}
    on:ready={onIframeLoad}
  />
{:else if userState != "loggedIn" && guestLaunchResponse?.launchType == GUEST_LAUNCH_CMSWAGER}
  <ScreenGamesCmsWager
    open={true}
    platform={guestLaunchResponse?.provider || "cmswager"}
    options_launch={{}}
    launchDescriptor={guestLaunchResponse}
    updateBalance={() => {}}
    on:terminalEvent={handleCmsWagerTerminalEvent}
    on:ready={onIframeLoad}
  />
{:else if cmsWagerLaunchOptions}
  <ScreenGamesCmsWager
    open={true}
    platform={"cmswager"}
    options_launch={cmsWagerLaunchOptions}
    updateBalance={() => {}}
    on:terminalEvent={handleCmsWagerTerminalEvent}
    on:ready={onIframeLoad}
  />
{:else}
  <div class="sportbook-content">
    <iframe
      class="sportbook-iframe"
      id="sportbook-iframe"
      bind:this={sportbookIframeEl}
      title=""
      allow="fullscreen; picture-in-picture"
      src={sportbookGameUrl}
      frameborder="0"
      on:load={onIframeLoad}
    />
  </div>
{/if}

<style>
  @media only screen and (max-width: 1199px) {
    .sportbook-content{
      width: 100%;
    }
    .sportbook-iframe {
      height: 100vh;
      width: 100%;
    } 
  }
  @media only screen and (min-width: 1200px) {
    .sportbook-content{
      width: 98.9vw;
    }
    .sportbook-iframe {
      width: 100%;    
      height: 100vh;
    }
  }
</style>