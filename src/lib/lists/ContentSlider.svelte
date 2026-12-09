<script>
    // Props
    export let contentSliders; // Array de objetos: [{name, ref}, ...]
    export let onOpenProviders; // Función para abrir proveedores
    export let active_view; // Función para abrir categorías
    export let onOpenGame; // Función para abrir juegos
    export let t;
    export let assetsBaseUrl;
    export let clientFolder = "";

    const imageFolders = {
        provider: "ProvidersTop",
        category: "CategoryTops",
        game: "GamesTop"
    };

    function getImagePath(item) {
        const folder = imageFolders[item.ref];
        if (!folder) return "";

        if (typeof assetsBaseUrl !== "string" || assetsBaseUrl.trim() === "") {
            throw new Error("ContentSlider requires a non-empty assetsBaseUrl prop.");
        }

        if (typeof clientFolder !== "string") {
            throw new Error("ContentSlider requires a clientFolder string prop.");
        }

        const baseUrl = assetsBaseUrl.trim().replace(/\/+$/, "");
        const normalizedClientFolder = clientFolder.trim().replace(/^\/+|\/+$/g, "");
        const clientPath = normalizedClientFolder ? `/${normalizedClientFolder}` : "";

        return `${baseUrl}${clientPath}/${folder}/${item.name}.webp`;
    }

    // Función para manejar el click según el tipo
    function handleClick(item) {
        switch(item.ref) {
            case 'provider':
                return () => onOpenProviders({name: item.name, code: item.name});
            case 'category':
                return () => active_view = item.name;
            case 'game':
                return () => onOpenGame(item.name);
            default:
                return () => {};
        }
    }

</script>

<div class="providerlist">
    <div class="providerlist__provider">
        {#each contentSliders as item}
            <button 
                class="providerlist__slide" 
                on:click={handleClick(item)}
            >
                <img 
                    class="providerlist__img" 
                    src={getImagePath(item)}    
                    alt="{item.ref}-{item.name}"
                >
                <div class="providerlist__parallax">
                    <div class="providerlist__playnow">
                       {t("provider.playNow")}
                    </div>
                </div>
            </button>
        {/each}
    </div>
</div>