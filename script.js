const titleScreen = document.getElementById("title-screen");
const gameScreen = document.getElementById("game-screen");
const resultScreen = document.getElementById("result-screen");

const timeEl = document.getElementById("time");
const scoreEl = document.getElementById("score");
const finalScoreEl = document.getElementById("final-score");

const startBtn = document.getElementById("start-btn");
const tapBtn = document.getElementById("tap-btn");

const adOverlay = document.getElementById("ad-overlay");
const closeAdBtn = document.getElementById("close-ad-btn");
const adTimerEl = document.getElementById("ad-timer");

const GAME_SECONDS = 10;
const AD_SECONDS = 3;

let score = 0;
let endTime = 0;
let gameRafId = null;
let adIntervalId = null;

function showScreen(screen) {
  [titleScreen, gameScreen, resultScreen].forEach((node) => {
    node.classList.remove("active");
  });
  screen.classList.add("active");
}

function startGame() {
  score = 0;
  scoreEl.textContent = String(score);
  endTime = performance.now() + GAME_SECONDS * 1000;
  showScreen(gameScreen);

  const tick = () => {
    const remainingMs = Math.max(0, endTime - performance.now());
    const remainingSec = (remainingMs / 1000).toFixed(1);
    timeEl.textContent = remainingSec;

    if (remainingMs <= 0) {
      endGame();
      return;
    }

    gameRafId = requestAnimationFrame(tick);
  };

  if (gameRafId !== null) {
    cancelAnimationFrame(gameRafId);
  }
  gameRafId = requestAnimationFrame(tick);
}

function endGame() {
  if (gameRafId !== null) {
    cancelAnimationFrame(gameRafId);
    gameRafId = null;
  }

  finalScoreEl.textContent = String(score);
  showScreen(resultScreen);
  showAd();
}

function showAd() {
  let remaining = AD_SECONDS;
  adTimerEl.textContent = String(remaining);
  closeAdBtn.disabled = true;
  closeAdBtn.textContent = `スキップまで ${remaining}秒`;

  adOverlay.classList.add("show");
  adOverlay.setAttribute("aria-hidden", "false");

  if (adIntervalId !== null) {
    clearInterval(adIntervalId);
  }

  adIntervalId = setInterval(() => {
    remaining -= 1;
    adTimerEl.textContent = String(Math.max(0, remaining));

    if (remaining <= 0) {
      clearInterval(adIntervalId);
      adIntervalId = null;
      closeAdBtn.disabled = false;
      closeAdBtn.textContent = "広告を閉じて再挑戦";
    } else {
      closeAdBtn.textContent = `スキップまで ${remaining}秒`;
    }
  }, 1000);
}

function closeAd() {
  adOverlay.classList.remove("show");
  adOverlay.setAttribute("aria-hidden", "true");
  showScreen(titleScreen);
}

startBtn.addEventListener("click", startGame);

tapBtn.addEventListener("click", () => {
  score += 1;
  scoreEl.textContent = String(score);
});

closeAdBtn.addEventListener("click", () => {
  if (closeAdBtn.disabled) {
    return;
  }
  closeAd();
});
