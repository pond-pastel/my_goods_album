let effectInterval;
const EFFECTS_LIST = [{
    id: 1,
    name: "キラキラ",
    identifier: "effect-sparkle",
    isColorTunable: true,
    minSize: 20,
    maxSize: 100
}, {
    id: 2,
    name: "ハート",
    identifier: "effect-heart",
    isColorTunable: true,
    minSize: 20,
    maxSize: 100,
    silverStreamers: 250,
    goldStreamers: 20
}, {
    id: 3,
    name: "スター",
    identifier: "effect-star",
    isColorTunable: true,
    minSize: 20,
    maxSize: 100,
    silverStreamers: 250,
    goldStreamers: 20
}, {
    id: 4,
    name: "銀テープ",
    identifier: "effect-silver-streamers",
    minSize: 10,
    maxSize: 20,
    silverStreamers: 3000,
    quantity: 10,
    order: 100
}, {
    id: 5,
    name: "金テープ",
    identifier: "effect-gold-streamers",
    minSize: 10,
    maxSize: 20,
    goldStreamers: 1000,
    quantity: 10,
    order: 100
}, {
    id: 6,
    name: "猫",
    identifier: "effect-cat",
    isColorTunable: true,
    minSize: 50,
    maxSize: 100,
    silverStreamers: 500,
    goldStreamers: 50,
    order: 2
}, {
    id: 7,
    name: "ペンライト",
    identifier: "effect-penlight",
    isColorTunable: true,
    minSize: 50,
    maxSize: 100,
    silverStreamers: 1000,
    goldStreamers: 100,
    order: 4
}, {
    id: 8,
    name: "しずく",
    identifier: "effect-droplet",
    isColorTunable: true,
    minSize: 30,
    maxSize: 50,
    silverStreamers: 250,
    goldStreamers: 30,
    quantity: 1,
    order: 1
}, {
    id: 9,
    name: "ダイヤ",
    identifier: "effect-diamond",
    minSize: 10,
    maxSize: 70,
    silverStreamers: 700,
    goldStreamers: 100,
    order: 3
}, {
    id: 10,
    name: "ふうせん",
    identifier: "effect-balloon",
    isColorTunable: true,
    minSize: 70,
    maxSize: 100,
    silverStreamers: 500,
    goldStreamers: 50,
    quantity: 1,
    order: 2
}];

export function getEffect(id) {
    return EFFECTS_LIST.find((effect) => effect.id === id);
}

export function loadEffects(settings, fn) {
    const effectsListEle = document.getElementById("effects-list");
    effectsListEle.innerHTML = "";
    const effectsIOwn = settings?.effectsIOwnList;
    const orderEffectList = EFFECTS_LIST.toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0));
    orderEffectList.forEach((effect) => {
        const button = document.createElement("button");
        button.id = `effect-button-${effect.id}`;
        button.classList.add("effect-button");
        button.addEventListener("click", () => {
            effectConfirm(settings, effect, {
                showPopup: fn.showPopup,
                showBanner: fn.showBanner,
                obtainingItems: fn.obtainingItems,
                addToast: fn.addToast,
                getSymbolSvg: fn.getSymbolSvg,
                applyNumberOfStreamers: fn.applyNumberOfStreamers
            });
        });
        if(effectsIOwn?.includes(effect.id)) {
            acquiredEffects(button, effect);
        } else {
            button.ariaLabel = `銀テープ${effect.silverStreamers}個、金テープ${effect.goldStreamers}個と${effect.name}を交換する。`;
        }
        if(effect.isColorTunable) {
            button.classList.add("color-tunable");
        }
        const svg = fn.getSymbolSvg(effect.identifier, "effect-svg");
        svg.style.setProperty("--folder-text-color", "var(--text-color)");
        const streamersGroup = document.createElement("div");
        streamersGroup.classList.add("streamers-group");
        const silverStreamers = effect.silverStreamers ?? 0;
        const goldStreamers = effect.goldStreamers ?? 0;
        if(silverStreamers === 0 && goldStreamers === 0) {
            const free = document.createElement("span");
            free.classList.add("mini-game-item");
            free.textContent = "Free";
            streamersGroup.append(free);
        }
        if(silverStreamers > 0) {
            const silver = document.createElement("span");
            silver.classList.add("mini-game-item");
            const silverSvg = fn.getSymbolSvg("silver-streamers", "silver-streamers-svg");
            const requiredAmountOfSilver = document.createElement("span");
            requiredAmountOfSilver.textContent = silverStreamers;
            silver.append(silverSvg, requiredAmountOfSilver);
            streamersGroup.append(silver);
        }
        if(goldStreamers > 0) {
            const gold = document.createElement("span");
            gold.classList.add("mini-game-item");
            const goldSvg = fn.getSymbolSvg("gold-streamers", "gold-streamers-svg");
            const requiredAmountOfGold = document.createElement("span");
            requiredAmountOfGold.textContent = goldStreamers;
            gold.append(goldSvg, requiredAmountOfGold);
            streamersGroup.append(gold);
        }
        const name = document.createElement("span");
        name.textContent = effect.name;
        button.append(svg, streamersGroup, name);
        effectsListEle.append(button);
    });
}

function acquiredEffects(button, effect) {
    button.disabled = true;
    button.classList.add("disabled", "exchanged");
    button.ariaHidden = `エフェクト「${effect.name}」は入手済みです。`;
}

function effectConfirm(settings, effect, fn) {
    const silverStreamers = settings?.items?.silverStreamers ?? 0;
    const goldStreamers = settings?.items?.goldStreamers ?? 0;
    const effectsIOwn = settings?.effectsIOwnList ?? [];
    if(effectsIOwn?.includes(effect.id)) {
        fn.showBanner("このエフェクトは既に入手済みです。");
        return;
    }
    const popupContent = document.createElement("div");
    popupContent.classList.add("popup-content");
    const title = document.createElement("div");
    title.classList.add("popup-title");
    popupContent.append(title);
    const streamersGroup = document.createElement("div");
    let buttons;
    if(silverStreamers < effect.silverStreamers || goldStreamers < effect.goldStreamers) {
        title.textContent = `エフェクト「${effect.name}」を交換できません。`;
        streamersGroup.textContent = "交換に必要なテープが不足しています。";
    } else {
        title.textContent = `エフェクト「${effect.name}」を交換しますか？`;
        const numberOfSilverStreamersUsed = effect?.silverStreamers ?? 0;
        if(numberOfSilverStreamersUsed > 0) {
            const silverStreamersGroup = document.createElement("div");
            silverStreamersGroup.classList.add("group");
            const currentSilverStreamers = document.createElement("span");
            currentSilverStreamers.classList.add("mini-game-item");
            currentSilverStreamers.ariaLabel = `現在の銀テープ: ${silverStreamers}枚`;
            const currentSilverStreamersSvg = fn.getSymbolSvg("silver-streamers", "silver-streamers-svg");
            currentSilverStreamers.append(currentSilverStreamersSvg, silverStreamers);
            const afterSilverStreamers = document.createElement("span");
            afterSilverStreamers.classList.add("mini-game-item");
            afterSilverStreamers.ariaLabel = `交換後の銀テープ: ${silverStreamers - numberOfSilverStreamersUsed}枚`;
            const afterSilverStreamersSvg = fn.getSymbolSvg("silver-streamers", "silver-streamers-svg");
            afterSilverStreamers.append(afterSilverStreamersSvg, (silverStreamers - numberOfSilverStreamersUsed));
            silverStreamersGroup.append(currentSilverStreamers, "→", afterSilverStreamers);
            streamersGroup.append(silverStreamersGroup);
        }
        const numberOfGoldStreamersUsed = effect?.goldStreamers ?? 0;
        if(numberOfGoldStreamersUsed > 0) {
            const goldStreamersGroup = document.createElement("div");
            goldStreamersGroup.classList.add("group");
            const currentGoldStreamers = document.createElement("span");
            currentGoldStreamers.classList.add("mini-game-item");
            currentGoldStreamers.ariaLabel = `現在の金テープ: ${goldStreamers}枚`;
            const currentGoldStreamersSvg = fn.getSymbolSvg("gold-streamers", "gold-streamers-svg");
            currentGoldStreamers.append(currentGoldStreamersSvg, goldStreamers);
            const afterGoldStreamers = document.createElement("span");
            afterGoldStreamers.classList.add("mini-game-item");
            afterGoldStreamers.ariaLabel = `交換後の金テープ: ${goldStreamers - numberOfGoldStreamersUsed}枚`;
            const afterGoldStreamersSvg = fn.getSymbolSvg("gold-streamers", "gold-streamers-svg");
            afterGoldStreamers.append(afterGoldStreamersSvg, (goldStreamers - numberOfGoldStreamersUsed));
            goldStreamersGroup.append(currentGoldStreamers, "→", afterGoldStreamers);
            streamersGroup.append(goldStreamersGroup);
        }
        console.log(numberOfSilverStreamersUsed, numberOfGoldStreamersUsed);
        if(numberOfSilverStreamersUsed === 0 && numberOfGoldStreamersUsed === 0) {
            const freeGroup = document.createElement("div");
            freeGroup.textContent = "このエフェクトは無料で入手できます。";
            streamersGroup.append(freeGroup);
        }
        buttons = [{
            text: "交換",
            fn: exchangeForEffects,
            arg: [settings, effect, fn]
        }, {
            text: "キャンセル"
        }];
    }
    const showHideButton = document.createElement("button");
    showHideButton.textContent = "エフェクトを表示/非表示";
    showHideButton.addEventListener("click", () => {
        showHideEffect(effect.id, null, {
            getSymbolSvg: fn.getSymbolSvg
        });
    });
    popupContent.append(streamersGroup, showHideButton);
    fn.showPopup(popupContent, buttons);
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if((settings?.checkbox?.["default-show-effect"] ?? true) && !query.matches) {
        startEffect(effect.id, [], {
            getSymbolSvg: fn.getSymbolSvg
        });
    }
}

async function exchangeForEffects(settings, effect, fn) {
    const silverStreamers = settings?.items?.silverStreamers ?? 0;
    const goldStreamers = settings?.items?.goldStreamers ?? 0;
    if(silverStreamers < effect.silverStreamers || goldStreamers < effect.goldStreamers) {
        return;
    }
    try {
        if(!Array.isArray(settings.effectsIOwnList)) {
            settings.effectsIOwnList = [];
        }
        const effectButtonEle = document.getElementById(`effect-button-${effect.id}`);
        acquiredEffects(effectButtonEle, effect);
        settings.effectsIOwnList.push(effect.id);
        let changedItems = [];
        if((effect.silverStreamers ?? 0)) {
            changedItems.push({
                name: "silverStreamers",
                count: (effect.silverStreamers * -1)
            });
        }
        if((effect.goldStreamers ?? 0)) {
            changedItems.push({
                name: "goldStreamers",
                count: (effect.goldStreamers * -1)
            });
        }
        const toastMessage = document.createElement("span");
        toastMessage.classList.add("group");
        const effectSvg = fn.getSymbolSvg(effect.identifier, "toast-effect-svg");
        toastMessage.append(effectSvg, `エフェクト「${effect.name}」`);
        fn.addToast(toastMessage);
        await fn.obtainingItems(changedItems);
    } catch(error) {
        console.error(`Error occurred while exchanging effect: ${error.message}`);
        fn.showBanner("エフェクトの交換に失敗しました。");
        return;
    }
}

export function createEffectSelect(settings, selectedId = null, id = null) {
    const effectsIOwn = settings?.effectsIOwnList ?? [];
    const effectList = EFFECTS_LIST.filter((effect) => effectsIOwn.includes(effect.id)).toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0));
    if(effectList.length === 0) {
        return;
    }
    const select = document.createElement("select");
    [{id: 0, name: "なし"}, ...effectList].forEach((effect) => {
        const option = document.createElement("option");
        option.value = effect.id;
        option.textContent = effect.name;
        if(selectedId === effect.id) {
            option.selected = true;
        }
        select.appendChild(option);
    });
    if (id) {
        select.id = id;
    } else {
        select.name = "effect-select";
    }
    return select;
}

export function startEffect(id, colorList, fn) {
    if(effectInterval) {
        return;
    }
    const effect = EFFECTS_LIST.find((effect) => effect.id === id);
    if(!effect) {
        return;
    }
    const effectsGroupEle = document.getElementById("effects-group");
    effectsGroupEle.innerHTML = "";
    addEffect(effect, colorList, fn);
    effectInterval = setInterval(addEffect, 700, effect, colorList, fn);
}

function addEffect(effect, colorList, fn) {
    for(let i = 0;i < (effect.quantity ?? 2);i++) {
        const effectsGroupEle = document.getElementById("effects-group");
        const effectEle = fn.getSymbolSvg(effect.identifier, "effect-svg");
        effectEle.classList.add("effect");
        const size = Math.floor(Math.random() * (effect.maxSize - effect.minSize)) + effect.minSize;
        effectEle.style.setProperty("--effect-size", `${size}px`);
        let posX = Math.floor(Math.random() * (window.innerWidth - size));
        let posY = Math.floor(Math.random() * (window.innerHeight - size));
        let speed = Math.floor(((Math.random() * 10) + 1)) * 1000;
        let startRotate = Math.floor(Math.random() * 360);
        let scale = 0;
        let moveX = Math.floor(Math.random() * (effect.maxSize * 3)) * (Math.random() < 0.5 ? -1 : 1);
        let moveY = Math.floor(Math.random() * (effect.maxSize * 3)) * (Math.random() < 0.5 ? -1 : 1);
        let rotate = startRotate + (Math.floor(Math.random() * 720) - 360);
        switch(effect.id) {
            case 4:
            case 5:
                posY = Math.floor(Math.random() * -10);
                speed = Math.floor((Math.random() * 2) + 5) * 1000;
                scale = 1;
                moveY = window.innerHeight;
                rotate = (Math.floor(Math.random() * 540) + 720) * (Math.random() < 0.5 ? -1 : 1);
                break;

            case 8:
                speed = Math.floor((Math.random() * 3) + 7) * 1000;
                startRotate = 0;
                moveX = 0;
                moveY = Math.floor(((Math.random() * 5) + 1) * size);
                rotate = 0;
                break;

            case 10:
                posY = size + window.innerHeight;
                speed = Math.floor((Math.random() * 7) + 3) * 1000;
                startRotate = 0;
                moveX = 0;
                moveY = (posY + size) * -1;
                rotate = 0;
                break;

            default:
                break;
        }
        effectEle.style.left = `${posX}px`;
        effectEle.style.top = `${posY}px`;
        effectEle.style.setProperty("--effect-speed", `${speed}ms`);
        effectEle.style.setProperty("--start-rotation", `${startRotate}deg`);
        effectEle.style.setProperty("--start-effect-scale", scale);
        effectEle.style.setProperty("--move-x", `${moveX}px`);
        effectEle.style.setProperty("--move-y", `${moveY}px`);
        effectEle.style.setProperty("--amount-of-rotation", `${rotate}deg`);
        if((colorList ?? []).length > 0 && effect.isColorTunable) {
            const colorIndex = Math.floor(Math.random() * (colorList ?? []).length);
            effectEle.style.setProperty("--effect-color", colorList[colorIndex]);
        }
        effectEle.addEventListener("animationend", () => {
            effectEle.remove();
        });
        effectsGroupEle.append(effectEle);
    }
}

export function endEffect() {
    if(effectInterval) {
        clearInterval(effectInterval);
        effectInterval = null;
    }
    const effectsGroupEle = document.getElementById("effects-group");
    effectsGroupEle.innerHTML = "";
}

export function showHideEffect(id, colorList, fn) {
    if(!effectInterval) {
        startEffect(id, colorList, fn);
    } else {
        endEffect();
    }
}