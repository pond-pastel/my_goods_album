export function getSymbolSvg(name, className) {
    const SVG_NS = "http://www.w3.org/2000/svg";
    const symbolSvg = document.createElementNS(SVG_NS, "svg");
    symbolSvg.classList.add(className);
    symbolSvg.ariaHidden = true;
    symbolSvg.setAttribute("viewBox", "0 0 100 100");
    switch(name) {
        case "folder":
        case "photo":
        case "acrylicStand":
        case "uchiwa":
        case "keyRing":
        case "penlight":
        case "towel":
        case "badge":
        case "bag":
        case "pouch":
            const identifier = name.replaceAll(/[A-Z]/g, (match) => `-${match.toLowerCase()}`);
            const iconSvgUse = document.createElementNS(SVG_NS, "use");
            iconSvgUse.setAttribute("href", `#icon-${identifier}-g`);
            symbolSvg.append(iconSvgUse);
            break;

        case "tickets":
            const ticketsSvgG = document.createElementNS(SVG_NS, "g");
            const ticketsSvgUse = document.createElementNS(SVG_NS, "use");
            ticketsSvgUse.setAttribute("href", "#tickets-g");
            ticketsSvgG.append(ticketsSvgUse);
            symbolSvg.append(ticketsSvgG);
            break;

        case "silver-streamers":
            const silverStreamersSvgG = document.createElementNS(SVG_NS, "g");
            const silverStreamersSvgTitle = document.createElementNS(SVG_NS, "title");
            silverStreamersSvgTitle.textContent = "銀テープ";
            const silverStreamersSvgUse = document.createElementNS(SVG_NS, "use");
            silverStreamersSvgUse.setAttribute("href", "#streamers-path");
            silverStreamersSvgUse.setAttribute("fill", "url(#silver-streamers-gradient)");
            silverStreamersSvgG.append(silverStreamersSvgTitle, silverStreamersSvgUse);
            symbolSvg.append(silverStreamersSvgG);
            break;

        case "gold-streamers":
            const goldStreamersSvgG = document.createElementNS(SVG_NS, "g");
            const goldStreamersSvgTitle = document.createElementNS(SVG_NS, "title");
            goldStreamersSvgTitle.textContent = "金テープ";
            const goldStreamersSvgUse = document.createElementNS(SVG_NS, "use");
            goldStreamersSvgUse.setAttribute("href", "#streamers-path");
            goldStreamersSvgUse.setAttribute("fill", "url(#gold-streamers-gradient)");
            goldStreamersSvgG.append(goldStreamersSvgTitle, goldStreamersSvgUse);
            symbolSvg.append(goldStreamersSvgG);
            break;

        case "mini-game-penlight":
        case "effect-sparkle":
        case "effect-heart":
        case "effect-star":
        case "effect-droplet":
        case "effect-cat":
        case "effect-penlight":
        case "effect-diamond":
        case "effect-balloon":
            const effectSvgUse = document.createElementNS(SVG_NS, "use");
            effectSvgUse.setAttribute("href", `#${name}-g`);
            symbolSvg.append(effectSvgUse);
            break;

        case "effect-silver-streamers":
        case "effect-gold-streamers":
            const effectStreamersSvgG = document.createElementNS(SVG_NS, "g");
            const effectStreamersSvgUse = document.createElementNS(SVG_NS, "use");
            effectStreamersSvgUse.setAttribute("href", "#effect-streamers-path");
            effectStreamersSvgUse.setAttribute("fill", `url(#${name}-gradient)`);
            effectStreamersSvgG.append(effectStreamersSvgUse);
            symbolSvg.append(effectStreamersSvgG);
            break;

        default:
            const defaultSvgUse = document.createElementNS(SVG_NS, "use");
            defaultSvgUse.setAttribute("href", "#icon-default-g");
            symbolSvg.append(defaultSvgUse);
            break;
    }
    return symbolSvg;
}