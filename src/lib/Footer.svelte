<script>
    import {register} from 'swiper/element/bundle';
    import { isMobile } from 'mobile-device-detect';
    import { onMount } from 'svelte';
    import {assetsPayments, assetsFlags, assetsFooter, assetsPDF } from "../js/utils/assetsUtils";
    import { detectIdiomPage } from "../js/utils/formatUtils";

    export let onCategoryChange;
    export let openChatLive;
    export let configFooter;
    export let t;
    
    let country = configFooter.country;
    console.log("countrycountrycountry",country);
    
    let isJustDomain = configFooter.isJustDomain || false;
    let isChat = configFooter.isChat;
    let categoryGames = configFooter.categoryGames;
    let createdIn = configFooter.createdIn;
    let payments = configFooter.payments;
    let socials = configFooter.social;
    let email = configFooter.email;
    let isGCB = configFooter.isGCB || "";
    let aditionalInfo = configFooter.aditionalInfo || "";
    let poweredByUS = configFooter.poweredByUS || false;
    // Imágenes opcionales en línea (arriba de poweredByUS). Ej: ["https://.../a.png", "https://.../b.png"]
    let footerImgs = configFooter.footerImgs || [];
    let platform = configFooter.platform;
    let bonus = configFooter.bonus;
    let aditionalTerms = configFooter.aditionalTerms || "";
    let linksChats = configFooter.linksChats;
    let activePanel = null;
    // Solo la URL principal viene del proyecto; las carpetas platform/idioma/pdf se arman igual que antes
    let route = detectIdiomPage(t("idiom"));
    let routePDF = assetsPDF(configFooter.assetsUrl, platform, isJustDomain ? country.cps : route);
   
    const currentYear = new Date().getFullYear();
    const slots = ["slot", "slotlive", "crash", "scratch"];
    const sports = ["sportbook", "sportbooklive", "horses", "virtual"];
    
    const categorySlot = categoryGames.filter(a => slots.includes(a));
    const categorySport = categoryGames.filter(a => sports.includes(a));

    const toggleAccordion = (panel) => { activePanel = activePanel === panel ? null : panel; };    

    const handleCategoryChange = (category) => {
        if (category === "sportbook" || category === "sportbooklive") {
            onCategoryChange(category, { sportbook: true, type: category });
            return;
        }
        onCategoryChange(category);
    };

    const initCarrousel = () => {
        const swiperEl = document.querySelector(".swiper-container__payments");
        const swiperParams = {
            spaceBetween: 20,
            slidesPerGroup: 2,
            slidesPerView: 'auto',
            speed: 1500,
            loop: isMobile?true:false,
            autoplay: {
                delay: 500,
            },
            watchSlidesProgress: true,
            slidesPerGroupAuto: true,
        };
        Object.assign(swiperEl, swiperParams);
        swiperEl.initialize();
    }

    onMount(() => {
        if (payments.length != 0) {
            register();
            initCarrousel();
        }
    });
</script>

<footer class="footer">
    <div class="footer__top">
        {#if payments.length != 0}
            <div class="footer__payments">
                <b>{t("footer.paymethods")}</b>
                <swiper-container class="swiper-container__payments" init="false">
                    {#each payments as payment}
                        <swiper-slide class="swiper-slide__payments">
                            <img src="{assetsPayments}{payment}.png" alt="payments-{payment}" loading="lazy">
                        </swiper-slide>
                    {/each}
                </swiper-container>
            </div>
        {:else}
        <div></div>
        {/if}
    </div>
    <div class="footer__top">
        <button class="footer--lang">
            <img src="{assetsFlags}{country.flag}.png" alt="{country.name}-flag" loading="lazy">
            <span>{country.name}</span>
        </button>
        {#if isChat}
        <button class="footer--chat" on:click={openChatLive}>
            <i class="icon--chat"></i>
            <span>{t("footer.chatOnLive")}</span>
        </button>
        {/if}
        {#each linksChats as linksChat}
            <a class="btn footer--chat {linksChat.name}" target="_blank" href={linksChat.url}>{linksChat.name}</a>
        {/each}
    </div>
    <div class="footer__accordion {bonus.length != 0?'bonus':''}">
        {#if categorySlot.length != 0}
        <div class="accordion {activePanel === 'panel1' ? 'active' : ''}">
            <button class="accordion__select" on:click={() => toggleAccordion('panel1')}>{t("categoryGame.slot")}</button>
            <div class="accordion__body">
                {#each categorySlot as category }
                    <button class="btn" on:click={() => handleCategoryChange(category)}>{t(`categoryGame.${category}`)}</button>
                {/each}
            </div>
        </div>
        {/if}
        {#if categorySport.length != 0}            
        <div class="accordion {activePanel === 'panel2' ? 'active' : ''}">
            <button class="accordion__select" on:click={() => toggleAccordion('panel2')}>{t("categoryGame.sportbook")}</button>
            <div class="accordion__body">
                {#each categorySport as category }
                    <button class="btn" on:click={() => handleCategoryChange(category)}>{t(`categoryGame.${category}`)}</button>
                {/each}
            </div>
        </div>
        {/if}

        <div class="accordion {activePanel === 'panel3' ? 'active' : ''}">
            <button class="accordion__select" on:click={() => toggleAccordion('panel3')}>{t("footer.s_p")}</button>
            <div class="accordion__body">
                <a href="{routePDF}/t&c.pdf" target="_blank">{t("footer.t_c")}</a>
                <a href="{routePDF}/p&p.pdf" target="_blank">{t("footer.p_p")}</a>
                <a href="{routePDF}/g&r.pdf" target="_blank">{t("footer.g_r")}</a>
                <a href="{routePDF}/p&a.pdf" target="_blank">{t("footer.p_a")}</a>
                <a href="{routePDF}/q&a.pdf" target="_blank">{t("footer.q_a")}</a>
                {#each aditionalTerms as terms}
                <a href="{routePDF}/{terms.name}.pdf" target="_blank">{t(`footer.${terms.name}`)}</a>
                {/each}
            </div>
        </div>
        {#if bonus.length != 0}
        <div class="accordion {activePanel === 'panel4' ? 'active' : ''}">
            <button class="accordion__select" on:click={() => toggleAccordion('panel4')}>{t("footer.promotions")}</button>
            <div class="accordion__body">
                {#each bonus as bono}
                <a href="{routePDF}/{bono.id || bono.name}.pdf"target="_blank">{bono.name}</a>
                {/each}
            </div>
        </div>
        {/if}
    </div>

    <div class="footer__container {payments.length == 0 && socials.length == 0 && !email?'info':''}">
        <div class="footer__container--sub">
            <!-- esto es el gcb es solo para universalrace -->
             
            {#if isGCB != ""}
            <div class="footer__container--sub1">
                <div class="footer__container-sub">{t("footer.disclaimer")}</div>
                <div class="footer__container__gcb">
                    <a href={isGCB} target="_blank">
                        <img src="https://seal.cgcb.info/1c0246df-1aa7-485a-a24c-21ae5e730000" alt="img-cetificate" loading="lazy">
                    </a>
                </div>
            </div>
            {/if}
            {#if footerImgs.length != 0}
            <div class="footer__extra-imgs">
                {#each footerImgs as img, i}
                    <img src={img} alt="footer-img-{i + 1}" loading="lazy">
                {/each}
            </div>
            {/if}
            {#if poweredByUS}
               <a href="https://universalsoft.net/" style="margin: 0 auto;" target="_blank" rel="noopener noreferrer">
                   <img src="https://assets-8374-generic.universalsoft.net/generic_imgs/Power_bi/power_bi.png" alt="poweredbyus-img" loading="lazy">
               </a>
            {/if}
        </div>

        {#if socials.length != 0 || email}
        <div class="footer__container--sub">
            {#if socials.length != 0}
            <div class="footer__social">    
                <b>{t("footer.follow")}:</b>
                <div class="footer__social--links">
                    {#each socials as social}
                    <a href={social.url} target="_blank"><p class="footer__social--{social.name}"></p></a>
                    {/each}
                </div>
            </div>
            {/if}
            {#if email}
            <div class="footer__contact"> 
                <b>{t("footer.contanct")}: </b>
                <a href="mailto:{email}">{email}</a>
            </div>
            {/if}
        </div>
        {/if}

        <div class="footer__container--sub">
            <div class="footer__imgs">
                <img src="{assetsFooter}more18{country.flag == "br"?"_br":""}.png" alt="more18-img" loading="lazy">
            </div>
            <div class="footer__bottom">
                {#if aditionalInfo}
                    <p>{aditionalInfo}</p>
                {/if}
                <p>{platform} {t("footer.declaration")}</p>
                <p>© {createdIn && createdIn != currentYear?`${createdIn+" - "+currentYear}`:currentYear} {platform}</p>
            </div>
        </div>
    </div>
</footer>
