let isPlayingMiniGame = false;
let isTrialPlaying = false;
let isAlreadyPlayed = false;
let controls;
let parameter = {};
let currentMiniGame;
let startDate;
let endTime;
let score = 0;
const MINI_GAME_CONTENT_LIST = {
    penlight: {
        title: "ペンライト振り",
        description: "10秒以内にペンライト（枠内）もしくはスペースキー、エンターキーを連打しよう！\n連打数に応じて報酬ゲット！\n※一度選んだ操作方法はゲーム中に変更できないよ！",
        ticketsToUse: 1,
        silverReward: [1/*~9*/, 3/*10~19*/, 5/*20~29*/, 7/*30~39*/, 10/*40~49*/, 15/*50~59*/, 20/*60~69*/, 25/*70~79*/, 30/*80~89*/, 35/*90~99*/, 40/*100~109*/, 50/*110~119*/, 60/*120~129*/, 70/*130~139*/, 80/*140~149*/, 90/*150~159*/, 100/*160~169*/, 110/*170~179*/, 130/*180~189*/, 150/*190~*/],
        goldReward: [...Array(8).fill(0)/*~79*/, 1/*80~89*/, 2/*90~99*/, 3/*100~109*/, 5/*110~119*/, 7/*120~129*/, 10/*130~139*/, 12/*140~149*/, 15/*150~159*/, 17/*160~169*/, 20/*170~179*/, 25/*180~189*/, 30/*190~*/],
        fraudStandards: 250
    },
    spotlight: {
        title: "スポットライトに当たれ！",
        description: "指定された色のスポットライトを素早くタップもしくは対応する1~5のキーを押そう！\n違う色を選んだり、制限時間以内に選択できなかったらゲームオーバーだよ！\n成功するほど時間が短くなったり、選択肢が増えるよ！\nスコアに応じて報酬ゲット！",
        ticketsToUse: 2,
        silverReward: [5/*~6*/, 15/*7~13*/, 30/*14~20*/, 50/*21~27*/, 70/*28~34*/, 90/*35~41*/, 120/*42~48*/, 150/*49~55*/, 180/*56~62*/, 210/*63~69*/, 250/*70~76*/, 300/*77~83*/, 350/*84~90*/, 400/*91~*/],
        goldReward: [1/*~6*/, 3/*7~13*/, 5/*14~20*/, 7/*21~27*/, 10/*28~34*/, 13/*35~41*/, 16/*42~48*/, 20/*49~55*/, 25/*56~62*/, 30/*63~69*/, 40/*70~76*/, 50/*77~83*/, 70/*84~90*/, 100/*91~*/],
        isNotSvgSymbol: true
    }
};
const SPOTLIGHT_COLOR_LIST = [
    {
        name: "ピンク",
        colorCode: "#e5a"
    },
    {
        name: "オレンジ",
        colorCode: "#e72"
    },
    {
        name: "水色",
        colorCode: "#3cf"
    },
    {
        name: "赤",
        colorCode: "#f33"
    },
    {
        name: "黄色",
        colorCode: "#dc5"
    },
    {
        name: "緑",
        colorCode: "#3c7"
    },
    {
        name: "青",
        colorCode: "#35e"
    }
];

export function loadMiniGame(settings, fn) {
    const miniGameButtonList = document.getElementById("mini-game-button-list");
    miniGameButtonList.innerHTML = "";
    Object.entries(MINI_GAME_CONTENT_LIST).forEach(([gameKey, gameData]) => {
        const button = document.createElement("button");
        button.classList.add("mini-game-button");
        button.ariaLabel = `${gameData.title}を開始`;
        button.addEventListener("click", () => {
            miniGame(settings, gameKey, fn);
        });
        let miniGameSvg;
        if(!gameData.isNotSvgSymbol) {
            miniGameSvg = fn.getSymbolSvg(`mini-game-${gameKey}`, "mini-game-svg");
        } else {
            switch(gameKey) {
                case "spotlight":
                    miniGameSvg = document.createElement("div");
                    miniGameSvg.classList.add("mini-game-spotlight-symbol");
                    miniGameSvg.style.setProperty("--spotlight-color", "#e5a");
                    break;
                default:
                    break;
            }
        }
        const ticketsGroup = document.createElement("div");
        ticketsGroup.classList.add("tickets-group");
        const tickets = document.createElement("span");
        tickets.classList.add("mini-game-item");
        const ticketsSvg = fn.getSymbolSvg("tickets", "tickets-svg");
        const numberOfTicketsToUse = document.createElement("span");
        numberOfTicketsToUse.textContent = gameData.ticketsToUse ?? "エラー";
        tickets.append(ticketsSvg, numberOfTicketsToUse);
        ticketsGroup.append(tickets);
        const title = document.createElement("span");
        title.textContent = gameData.title;
        button.append(miniGameSvg, ticketsGroup, title);
        miniGameButtonList.append(button);
    });
}

export function addMiniGameMessage(message, color = null) {
    const messageListEle = document.getElementById("mini-game-message-list");
    const messageBg = document.createElement("div");
    messageBg.classList.add("mini-game-message-bg");
    messageBg.addEventListener("animationend", () => {
        hideMiniGameMessage(messageBg);
    });
    const messageEle = document.createElement("div");
    messageEle.classList.add("mini-game-message");
    messageEle.textContent = message;
    if(color) {
        if(typeof color === "string") {
            messageBg.style.setProperty("--message-color", color);
        } else {
            messageBg.style.setProperty("--message-color", (color?.bg ?? "#fff"));
            messageEle.style.setProperty("--message-text-color", (color?.text ?? "#000"));
        }
    }
    messageBg.append(messageEle);
    messageListEle.append(messageBg);
}

function hideMiniGameMessage(ele) {
    ele.remove();
}

function miniGame(settings, game, fn) {
    const SVG_NS = "http://www.w3.org/2000/svg";
    const content = MINI_GAME_CONTENT_LIST[game];
    console.log(settings?.items?.tickets);
    /*if((settings?.items?.tickets ?? 0) < (content.ticketsToUse ?? Infinity)) {
        fn.showBanner("チケットが足りません。");
        return;
    }*/
    resetMiniGame();
    const popupContent = document.createElement("div");
    const miniGameTitle = document.createElement("h3");
    miniGameTitle.classList.add("mini-game-title");
    miniGameTitle.textContent = content.title;
    const miniGameTrialText = document.createElement("div");
    miniGameTrialText.id = "mini-game-trial-text";
    miniGameTrialText.classList.add("center-text");
    miniGameTrialText.textContent = "お試しプレイ";
    miniGameTrialText.style.display = "none";
    const miniGameDescription = document.createElement("div");
    miniGameDescription.id = "mini-game-description";
    [...(content.description ?? "").split("\n"), "お試しプレイではチケットは消費されず、報酬の獲得、ハイスコアの記録、プレイ回数の記録ができません。"].forEach((line) => {
        const lineElement = document.createElement("div");
        lineElement.textContent = line;
        miniGameDescription.append(lineElement);
    });
    const ticketsGroup = document.createElement("div");
    ticketsGroup.classList.add("group");
    const ticketsToBeUsed = document.createElement("span");
    ticketsToBeUsed.classList.add("mini-game-item");
    const ticketsSvg = fn.getSymbolSvg("tickets", "tickets-svg");
    const numberOfTicketsToUse = document.createElement("span");
    numberOfTicketsToUse.textContent = `×${content.ticketsToUse ?? "???"}`;
    numberOfTicketsToUse.ariaLabel = `${content.ticketsToUse}枚`;
    ticketsToBeUsed.append(ticketsSvg, numberOfTicketsToUse);
    ticketsGroup.append("消費チケット数: ", ticketsToBeUsed );
    miniGameDescription.append(ticketsGroup);
    const playingContent = document.createElement("div");
    playingContent.id = "mini-game-playing-content";
    playingContent.append(miniGameDescription);
    const playingGroup = document.createElement("div");
    playingGroup.id = "mini-game-playing-group";
    playingGroup.style.display = "none";
    const preparationGroup = document.createElement("div");
    preparationGroup.id = "mini-game-preparation-group";
    const resultContent = document.createElement("div");
    resultContent.id = "mini-game-result-content";
    resultContent.style.display = "none";
    switch(game) {
        case "penlight":
            currentMiniGame = "penlight";
            const timer = document.createElement("div");
            timer.id = "mini-game-timer";
            timer.textContent = "10";
            const penlightButtonGroup = document.createElement("div");
            penlightButtonGroup.classList.add("button-group");
            const penlightButton = document.createElement("button");
            penlightButton.classList.add("mini-game-content-button");
            penlightButton.ariaLabel = "ペンライトを連打しよう！";
            const penlightSvg = document.createElementNS(SVG_NS, "svg");
            penlightSvg.id = "mini-game-penlight-svg";
            penlightSvg.classList.add("mini-game-penlight-svg");
            penlightSvg.setAttribute("viewBox", "0 0 16 32");
            const position = Math.random() < 0.5 ? "top" : "bottom";
            const penlightUse = document.createElementNS(SVG_NS, "use");
            penlightUse.setAttribute("href", `#penlight-${position}-g`);
            penlightButton.addEventListener("pointerdown", (e) => {
                e.preventDefault();
                penlightMiniGame(settings, "pointerdown", {
                    showBanner: fn.showBanner,
                    closePopup: fn.closePopup,
                    obtainingItems: fn.obtainingItems,
                    getSymbolSvg: fn.getSymbolSvg
                });
            });
            penlightSvg.append(penlightUse);
            penlightButton.append(penlightSvg);
            penlightButtonGroup.append(penlightButton);
            const penlightStartButtonGroup = document.createElement("div");
            penlightStartButtonGroup.classList.add("button-group");
            const penlightStartButton = document.createElement("button");
            penlightStartButton.textContent = "スタート";
            penlightStartButton.addEventListener("click", () => {
                if((settings?.items?.tickets ?? 0) < (content.ticketsToUse ?? Infinity)) {
                    fn.showBanner("チケットが足りません。");
                    return;
                }
                miniGameStart();
            });
            const penlightTrialButton = document.createElement("button");
            penlightTrialButton.textContent = "お試しプレイ";
            penlightTrialButton.addEventListener("click", () => {
                miniGameTrialStart();
                miniGameStart();
            });
            penlightStartButtonGroup.append(penlightStartButton, penlightTrialButton);
            preparationGroup.append(penlightStartButtonGroup);
            playingGroup.append(timer, penlightButtonGroup);
            break;

        case "spotlight":
            currentMiniGame = "spotlight";
            const timeBar = document.createElement("div");
            timeBar.id = "mini-game-time-bar";
            const spotlightTargetGroup = document.createElement("div");
            spotlightTargetGroup.classList.add("flex-center-group", "large-text", "bold-text");
            const spotlightTarget = document.createElement("div");
            spotlightTarget.id = "mini-game-spotlight-target";
            spotlightTargetGroup.append(spotlightTarget, "に当たれ！");
            const spotlightButtonGroup = document.createElement("div");
            spotlightButtonGroup.classList.add("mini-game-spotlight-button-group");
            for(let i = 0; i < 5; i++) {
                const spotlightButton = document.createElement("button");
                spotlightButton.classList.add("mini-game-spotlight-button");
                spotlightButton.id = `mini-game-spotlight-button-${i}`;
                const spotlightSymbol = document.createElement("div");
                spotlightSymbol.classList.add("mini-game-spotlight-symbol");
                spotlightButton.append(spotlightSymbol, i + 1);
                spotlightButton.addEventListener("click", () => {
                    spotlightMiniGame(settings, (i + 1), {
                        showBanner: fn.showBanner,
                        closePopup: fn.closePopup,
                        obtainingItems: fn.obtainingItems,
                        getSymbolSvg: fn.getSymbolSvg
                    });
                });
                if(i >= 3) {
                    spotlightButton.style.display = "none";
                }
                spotlightButtonGroup.append(spotlightButton);
            }
            playingGroup.append(timeBar, spotlightTargetGroup, spotlightButtonGroup);
            const spotlightStartButtonGroup = document.createElement("div");
            spotlightStartButtonGroup.classList.add("button-group");
            const spotlightStartButton = document.createElement("button");
            spotlightStartButton.textContent = "スタート";
            spotlightStartButton.addEventListener("click", () => {
                if((settings?.items?.tickets ?? 0) < (content.ticketsToUse ?? Infinity)) {
                    fn.showBanner("チケットが足りません。");
                    return;
                }
                spotlightMiniGameStart(settings, {
                    showBanner: fn.showBanner,
                    closePopup: fn.closePopup,
                    obtainingItems: fn.obtainingItems,
                    getSymbolSvg: fn.getSymbolSvg
                });
            });
            const spotlightTrialButton = document.createElement("button");
            spotlightTrialButton.textContent = "お試しプレイ";
            spotlightTrialButton.addEventListener("click", () => {
                miniGameTrialStart();
                spotlightMiniGameStart(settings, {
                    showBanner: fn.showBanner,
                    closePopup: fn.closePopup,
                    obtainingItems: fn.obtainingItems,
                    getSymbolSvg: fn.getSymbolSvg
                });
            });
            spotlightStartButtonGroup.append(spotlightStartButton, spotlightTrialButton);
            preparationGroup.append(spotlightStartButtonGroup);
            break;

        default:
            fn.showBanner("エラーが発生しました。");
            return;
    }
    playingContent.append(playingGroup, preparationGroup);
    isAlreadyPlayed = false;
    const cancelButtonGroup = document.createElement("div");
    cancelButtonGroup.classList.add("button-group");
    const cancelButton = document.createElement("button");
    cancelButton.id = "mini-game-cancel-button";
    cancelButton.textContent = "キャンセル";
    cancelButton.addEventListener("click", () => {
        if(!isPlayingMiniGame) {
            resetMiniGame();
            fn.closePopup();
        }
    });
    cancelButtonGroup.append(cancelButton);
    popupContent.append(miniGameTitle, miniGameTrialText, playingContent, resultContent, cancelButtonGroup);
    fn.showPopup(popupContent, []);
}

function timeLimit(settings, fn) {
    const remainingTime = Math.max(0, (endTime - Date.now()));
    const miniGameTimerEle = document.getElementById("mini-game-timer");
    if(miniGameTimerEle) {
        miniGameTimerEle.textContent = Math.floor(remainingTime / 1000);
    }
    const miniGameTimeBarEle = document.getElementById("mini-game-time-bar");
    if(miniGameTimeBarEle) {
        miniGameTimeBarEle.style.setProperty("--time-bar-size", `${100 - (((endTime - startDate) - remainingTime) / (endTime - startDate) * 100)}%`);
    }
    if(currentMiniGame === "penlight" && parameter.isCanMessage && remainingTime < 4000) {
        parameter.isCanMessage = false;
        addMiniGameMessage("ラストスパート！");
    }
    if((startDate && endTime < Date.now())) {
        miniGameEnd(settings, {
            showBanner: fn.showBanner,
            closePopup: fn.closePopup,
            obtainingItems: fn.obtainingItems,
            getSymbolSvg: fn.getSymbolSvg
        });
    } else if(isPlayingMiniGame) {
        requestAnimationFrame(() => timeLimit(settings, fn));
    }
}

function penlightMiniGame(settings, operation, fn) {
    if(!controls) {
        parameter = {
            direction: 1,
            timeLimitMs: 10000,
            rotation: 0,
            rotationDirection: -1,
            isCanMessage: true
        };
        startDate = Date.now();
        endTime = startDate + parameter.timeLimitMs;
        timeLimit(settings, {
            showBanner: fn.showBanner,
            closePopup: fn.closePopup,
            obtainingItems: fn.obtainingItems,
            getSymbolSvg: fn.getSymbolSvg
        });
        controls = operation;
    }
    if(Date.now() > endTime || controls !== operation) {
        return;
    }
    score += 1;
    parameter.direction *= -1;
    parameter.rotation = (parameter.rotation ?? 0) + ((parameter.rotationDirection ?? 0) * 3);
    const rotation = parameter.rotation ?? 0;
    if(rotation >= 30 || rotation <= -30) {
        parameter.rotationDirection *= -1;
    }
    const penlightSvgEle = document.getElementById("mini-game-penlight-svg");
    if(penlightSvgEle) {
        penlightSvgEle.style.setProperty("--penlight-rotation", `${parameter.rotation}deg`);
        if(parameter.direction > 0) {
            penlightSvgEle.classList.remove("left");
            penlightSvgEle.classList.add("right");
        } else {
            penlightSvgEle.classList.remove("right");
            penlightSvgEle.classList.add("left");
        }
    }
}

function setSpotlightMiniGame() {
    if((parameter.time ?? 5000) > 1000 && score % 3 === 0 && score > 0) {
        parameter.time = (parameter.time ?? 5000) - 500;
        addMiniGameMessage("スピードアップ！");
    }
    if(parameter.numberOfOptions < 5 && score % 10 === 0 && score > 0) {
        const spotlightButtonEle = document.getElementById(`mini-game-spotlight-button-${parameter.numberOfOptions}`);
        if(spotlightButtonEle) {
            spotlightButtonEle.style.removeProperty("display");
        }
        parameter.numberOfOptions = (parameter.numberOfOptions ?? 3) + 1;
        addMiniGameMessage("難易度アップ！");
    }
    const time = parameter.time ?? 5000;
    startDate = Date.now();
    endTime = startDate + time;
    const shuffledColorList = [...SPOTLIGHT_COLOR_LIST].sort(() => Math.random() - 0.5);
    console.log(shuffledColorList);
    const targetEle = document.getElementById("mini-game-spotlight-target");
    if(targetEle) {
        targetEle.innerHTML = "";
        const index = Math.floor(Math.random() * parameter.numberOfOptions);
        parameter.targetIndex = index;
        const targetColor = shuffledColorList[index];
        if(Math.random() < 0.5) {
            targetEle.textContent = targetColor.name;
        } else {
            const spotlightSymbolGroup = document.createElement("div");
            spotlightSymbolGroup.classList.add("mini-game-spotlight-symbol-group");
            const spotlightSymbol = document.createElement("div");
            spotlightSymbol.classList.add("mini-game-spotlight-symbol");
            spotlightSymbol.style.setProperty("--spotlight-color", targetColor.colorCode);
            spotlightSymbolGroup.appendChild(spotlightSymbol);
            targetEle.appendChild(spotlightSymbolGroup);
        }
    }
    for(let i = 0; i < parameter.numberOfOptions; i++) {
        const spotlightButtonEle = document.getElementById(`mini-game-spotlight-button-${i}`);
        const spotlightSymbolEle = spotlightButtonEle.querySelector(".mini-game-spotlight-symbol");
        spotlightSymbolEle.style.setProperty("--spotlight-color", shuffledColorList[i].colorCode);
    }
}

function spotlightMiniGameStart(settings, fn) {
    if(!isAlreadyPlayed) {
        const colorCodeCheckboxEle = document.getElementById("spotlight-color-code-checkbox");
        parameter = {
            isUseColorCode: (colorCodeCheckboxEle?.checked ?? false),
            time: 5000,
            numberOfOptions: 3
        };
        startDate = Date.now();
        endTime = startDate + parameter.time;
        miniGameStart();
        timeLimit(settings, {
            showBanner: fn.showBanner,
            closePopup: fn.closePopup,
            obtainingItems: fn.obtainingItems,
            getSymbolSvg: fn.getSymbolSvg
        });
        setSpotlightMiniGame();
    }
}

function spotlightMiniGame(settings, index, fn) {
    console.log(index);
    if(index > parameter.numberOfOptions) {
        return;
    }
    if((index - 1) === parameter.targetIndex) {
        score += 1;
        setSpotlightMiniGame();
    } else {
        miniGameEnd(settings, fn);
    }
}

function miniGameTrialStart() {
    isTrialPlaying = true;
    const trialTextEle = document.getElementById("mini-game-trial-text");
    if(trialTextEle) {
        trialTextEle.style.removeProperty("display");
    }
}

function miniGameStart() {
    isPlayingMiniGame = true;
    isAlreadyPlayed = true;
    const spotlightPreparationEle = document.getElementById("mini-game-preparation-group");
    if(spotlightPreparationEle) {
        spotlightPreparationEle.style.display = "none";
    }
    const spotlightPlayingEle = document.getElementById("mini-game-playing-group");
    if(spotlightPlayingEle) {
        spotlightPlayingEle.style.removeProperty("display");
    }
    const miniGameCancelButtonEle = document.getElementById("mini-game-cancel-button");
    miniGameCancelButtonEle.style.display = "none";
    const miniGameDescription = document.getElementById("mini-game-description");
    miniGameDescription.style.display = "none";
    const popupEle = document.getElementById("popup");
    popupEle.style.overflow = "hidden";
}

async function miniGameEnd(settings, fn) {
    if(!isAlreadyPlayed) {
        return;
    }
    const playingContentEle = document.getElementById("mini-game-playing-content");
    const resultContentEle = document.getElementById("mini-game-result-content");
    playingContentEle.style.display = "none";
    resultContentEle.innerHTML = "";
    const popupEle = document.getElementById("popup");
    popupEle.style.removeProperty("overflow");
    resultContentEle.style.removeProperty("display");
    let silverStreamers = 0;
    let goldStreamers = 0;
    let isError = false;
    const miniGame = MINI_GAME_CONTENT_LIST[currentMiniGame];
    const silverReward = miniGame?.silverReward;
    const silverMaxIndex = (silverReward?.length ?? 0) - 1;
    const goldReward = miniGame?.goldReward;
    const goldMaxIndex = (goldReward?.length ?? 0) - 1;
    const fraudStandards = miniGame?.fraudStandards ?? Infinity;
    const isFraud = score >= fraudStandards;
    console.log(currentMiniGame);
    switch(currentMiniGame) {
        case "penlight":
            if(isFraud) {
                silverStreamers = silverReward[0];
                goldStreamers = goldReward[0];
            } else {
                const penlightIndex = Math.floor(score / 10);
                if(silverReward.length > penlightIndex) {
                    silverStreamers = silverReward[penlightIndex];
                } else {
                    silverStreamers = silverReward[silverMaxIndex];
                }
                if(goldReward.length > penlightIndex) {
                    goldStreamers = goldReward[penlightIndex];
                } else {
                    goldStreamers = goldReward[goldMaxIndex];
                }
            }
            addMiniGameMessage("終了！");
            break;

        case "spotlight":
            if(isFraud) {

            } else {
                const spotlightIndex = Math.floor(score / 7);
                if(silverMaxIndex >= spotlightIndex) {
                    silverStreamers = silverReward[spotlightIndex];
                } else {
                    silverStreamers = silverReward[silverMaxIndex];
                }
                if(goldMaxIndex >= spotlightIndex) {
                    goldStreamers = goldReward[spotlightIndex];
                } else {
                    goldStreamers = goldReward[goldMaxIndex];
                }
            }
            addMiniGameMessage("ゲームオーバー");
            break;

        default:
            isError = true;
            console.error("Unknown mini-game type");
            break;
    }
    if(!isTrialPlaying) {
        let changedItems = [];
        if(silverStreamers) {
            changedItems.push({
                name: "silverStreamers",
                count: silverStreamers
            });
        }
        if(goldStreamers) {
            changedItems.push({
                name: "goldStreamers",
                count: goldStreamers
            });
        }
        changedItems.push({
            name: "tickets",
            count: ((miniGame?.ticketsToUse ?? 1) * -1)
        });
        if(!settings.highScore) {
            settings.highScore = {};
        }
        let isHighScoreAchieved = false;
        const highScore = settings?.highScore?.[currentMiniGame] ?? -1;
        if(score > highScore && !isFraud) {
            settings.highScore[currentMiniGame] = score;
            isHighScoreAchieved = true;
        }
        if(!settings.playCount) {
            settings.playCount = {};
        }
        const playCount = settings?.playCount?.[currentMiniGame];
        const playCountLastDay = settings?.playCount?.[`${currentMiniGame}LastDay`];
        settings.playCount[currentMiniGame] = (playCount ?? 0) + 1;
        const date = new Date(Date.now());
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const dateText = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        if(playCountLastDay?.date === dateText) {
            settings.playCount[`${currentMiniGame}LastDay`].count = playCountLastDay?.count + 1;
        } else {
            settings.playCount[`${currentMiniGame}LastDay`] = {
                date: dateText,
                count: 1
            };
        }
        try {
            await fn.obtainingItems(changedItems);
        } catch(error) {
            console.error(`Error saving settings: ${error}`);
            isError = true;
        }
        if(isError) {
            fn.showBanner("エラーが発生しました。");
        } else {
            if(!isFraud) {
                const scoreGroup = document.createElement("div");
                scoreGroup.classList.add("score-group");
                const scoreEle = document.createElement("span");
                scoreEle.textContent = `Score: ${score}`;
                scoreGroup.append(scoreEle);
                const highScoreEle = document.createElement("div");
                if(isHighScoreAchieved) {
                    highScoreEle.textContent = `New High Score: ${score}`;
                } else {
                    highScoreEle.textContent = `High Score: ${highScore}`;
                }
                resultContentEle.append(scoreGroup, highScoreEle);
            }
            const rewardGroup = document.createElement("div");
            rewardGroup.classList.add("group");
            const rewardMessage = document.createElement("div");
            rewardMessage.classList.add("large-text", "bold-text");
            rewardMessage.textContent = "報酬";
            rewardGroup.append(rewardMessage);
            if(silverStreamers > 0 || (silverStreamers <= 0 && goldStreamers <= 0)) {
                const silverRewardEle = document.createElement("span");
                silverRewardEle.classList.add("mini-game-item");
                silverRewardEle.ariaLabel = `銀テープ: ${silverStreamers}枚`;
                const silverSvg = fn.getSymbolSvg("silver-streamers", "silver-streamers-svg");
                const numberOfSilver = document.createElement("span");
                numberOfSilver.ariaLabel = "";
                numberOfSilver.textContent = silverStreamers;
                silverRewardEle.append(silverSvg, numberOfSilver);
                rewardGroup.append(silverRewardEle);
            }
            if(goldStreamers > 0) {
                const goldRewardEle = document.createElement("span");
                goldRewardEle.classList.add("mini-game-item");
                goldRewardEle.ariaLabel = `金テープ: ${goldStreamers}枚`;
                const goldSvg = fn.getSymbolSvg("gold-streamers", "gold-streamers-svg");
                const numberOfGold = document.createElement("span");
                numberOfGold.ariaLabel = "";
                numberOfGold.textContent = goldStreamers;
                goldRewardEle.append(goldSvg, numberOfGold);
                rewardGroup.append(goldRewardEle);
            }
            resultContentEle.append(rewardGroup);
        }
    } else {
        const scoreEle = document.createElement("div");
        scoreEle.textContent = `Score: ${score}`;
        resultContentEle.append(scoreEle);
        const highScore = settings?.highScore?.[currentMiniGame] ?? -1;
        if(highScore >= 0) {
            const highScoreEle = document.createElement("div");
            highScoreEle.textContent = `High Score: ${highScore}`;
            resultContentEle.append(highScoreEle);
        }
    }
    resetMiniGame();
    const closeButtonGroup = document.createElement("div");
    closeButtonGroup.classList.add("button-group");
    const closeButton = document.createElement("button");
    closeButton.textContent = "閉じる";
    closeButton.addEventListener("click", () => {
        fn.closePopup();
    });
    closeButtonGroup.append(closeButton);
    resultContentEle.append(closeButtonGroup);
}

function resetMiniGame() {
    isPlayingMiniGame = false;
    isTrialPlaying = false;
    controls = null;
    parameter = {};
    currentMiniGame = null;
    startDate = null;
    score = 0;
}

export function miniGameKeyOperation(settings, keyEve, fn) {
    console.log(currentMiniGame);
    if(currentMiniGame) {
        switch(currentMiniGame) {
            case "penlight":
                const penlightUseKeyList = ["Enter", " "];
                if(!keyEve.repeat && penlightUseKeyList.includes(keyEve.key) && isPlayingMiniGame) {
                    penlightMiniGame(settings, keyEve.key, fn);
                }
                break;

            case "spotlight":
                const spotlightUseKeyList = ["1", "2", "3", "4", "5"];
                if(!keyEve.repeat && spotlightUseKeyList.includes(keyEve.key)) {
                    spotlightMiniGame(settings, Number(keyEve.key), fn);
                }
                break;
            
            default:
                console.error("Unknown mini-game");
        }
    }
}

export function showMiniGameDetails(settings, fn) {
    const bannerContent = document.createElement("div");
    let isNoData = true;
    const highScore = settings?.highScore;
    if((Object.keys(highScore ?? {})?.length ?? 0) > 0) {
        const highScoreTitle = document.createElement("p");
        highScoreTitle.classList.add("large-text", "bold-text");
        highScoreTitle.textContent = "ミニゲームのハイスコア";
        bannerContent.append(highScoreTitle);
        Object.entries(highScore).forEach(([game, score]) => {
            const gameScore = document.createElement("div");
            const gameName = MINI_GAME_CONTENT_LIST[game]?.title ?? "不明なミニゲーム";
            gameScore.textContent = `${gameName}のハイスコア: ${score}`;
            bannerContent.append(gameScore);
        });
        isNoData = false;
    }
    const playCount = settings?.playCount;
    if((Object.keys(playCount ?? {})?.length ?? 0) > 0) {
        const playCountTitle = document.createElement("p");
        playCountTitle.classList.add("large-text", "bold-text");
        playCountTitle.textContent = "ミニゲームのプレイ回数";
        bannerContent.append(playCountTitle);
        Object.entries(playCount).forEach(([game, count]) => {
            if(typeof count === "number") {
                const gameCount = document.createElement("div");
                const gameName = MINI_GAME_CONTENT_LIST[game]?.title ?? "不明なミニゲーム";
                gameCount.textContent = `${gameName}のプレイ回数: ${count}回`;
                bannerContent.append(gameCount);
            }
        });
        isNoData = false;
    }
    const items = settings?.items;
    if(Object.keys(items ?? {}).length > 0) {
        const itemTitle = document.createElement("p");
        itemTitle.classList.add("large-text", "bold-text");
        itemTitle.textContent = "アイテム総獲得数";
        bannerContent.append(itemTitle);
        const ticketsTotal = items?.ticketsTotal;
        if(typeof ticketsTotal === "number") {
            const ticketsTotalElement = document.createElement("div");
            ticketsTotalElement.textContent = `チケット総獲得数: ${ticketsTotal}枚`;
            bannerContent.append(ticketsTotalElement);
        }
        const silverStreamersTotal = items?.silverStreamersTotal;
        if(typeof silverStreamersTotal === "number") {
            const silverStreamersTotalElement = document.createElement("div");
            silverStreamersTotalElement.textContent = `銀テープ総獲得数: ${silverStreamersTotal}枚`;
            bannerContent.append(silverStreamersTotalElement);
        }
        const goldStreamersTotal = items?.goldStreamersTotal;
        if(typeof goldStreamersTotal === "number") {
            const goldStreamersTotalElement = document.createElement("div");
            goldStreamersTotalElement.textContent = `金テープ総獲得数: ${goldStreamersTotal}枚`;
            bannerContent.append(goldStreamersTotalElement);
        }
        isNoData = false;
    }
    if(isNoData) {
        const noDataMessage = document.createElement("div");
        noDataMessage.textContent = "データがありません。";
        bannerContent.append(noDataMessage);
    }
    fn.showBanner(bannerContent);
}