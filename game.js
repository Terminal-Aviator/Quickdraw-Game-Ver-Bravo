const outlawList = ["knight", "forgotten"];
const sheriffList = ["devilsheriff", "crueller"];
let selectedOutlaw = null, selectedSheriff = null;
let ready = false, enemyTimeout, start;
let wins = 0, losses = 0;

const outlawChoices = document.getElementById("outlawChoices");
const sheriffChoices = document.getElementById("sheriffChoices");
const startBtn = document.getElementById("startBtn");
const shootBtn = document.getElementById("shootBtn");
const resetBtn = document.getElementById("resetBtn");
const msg = document.getElementById("msg");
const flash = document.getElementById("flash");
const scoreDisplay = document.getElementById("score");
const modeSelect = document.getElementById("mode");
const charSelect = document.getElementById("charSelect");
const arena = document.getElementById("arena");

const gunshot = document.getElementById("gunshot");
const hitSound = document.getElementById("hit");
const foulSound = document.getElementById("foul");

function playSound(audio){
  audio.currentTime = 0;
  audio.play();
}

function updateScore(result){
  if(result === "win") wins++;
  else losses++;
  scoreDisplay.textContent = `Wins: ${wins} | Losses: ${losses}`;
}

function getDifficultyDelay(){
  const mode = modeSelect.value;
  if(mode === "easy") return 400;
  if(mode === "hard") return 100;
  return 200;
}

function createCharOption(role, name){
  const img = document.createElement("img");
  const portraitPath = `assets/${role}_${name}_portrait.png`;
  img.src = portraitPath;
  img.className = "char-option";

  // Fallback image if portrait fails to load
  img.onerror = () => {
    console.error(`Failed to load portrait: ${portraitPath}`);
    img.src = "assets/default_portrait.png";
  };

  img.onclick = () => {
    document.querySelectorAll(`#${role}Choices .char-option`).forEach(el => el.classList.remove("selected"));
    img.classList.add("selected");
    if(role === "outlaw") selectedOutlaw = name;
    else selectedSheriff = name;
    startBtn.disabled = !(selectedOutlaw && selectedSheriff);
  };

  return img;
}

function setupCharacterSelect(){
  outlawList.forEach(name => outlawChoices.appendChild(createCharOption("outlaw", name)));
  sheriffList.forEach(name => sheriffChoices.appendChild(createCharOption("sheriff", name)));
}

function setSprite(role, state){
  const name = role === "outlaw" ? selectedOutlaw : selectedSheriff;
  document.getElementById(role).src = `assets/${role}_${name}_${state}.png`;
}

function showFlash(){
  flash.style.opacity = 1;
  setTimeout(() => flash.style.opacity = 0, 100);
}

function startDuel(){
  charSelect.style.display = "none";
  arena.style.display = "flex";
  msg.style.display = "block";
  shootBtn.style.display = "inline-block";
  
  setSprite("outlaw", "idle");
  setSprite("sheriff", "idle");
  
  reset();
}

function reset(){
  resetBtn.style.display = "none";
  shootBtn.disabled = true;

  ready = false;
  msg.textContent = "Wait for the signal…";
  setSprite("outlaw", "idle");
  setSprite("sheriff", "idle");

  let delay = Math.random() * 100 + 1000;

  setTimeout(() => {
    setSprite("sheriff", "ready");
    setSprite("outlaw", "ready");
    msg.textContent = "...Get ready...";
  }, delay - 800);

  setTimeout(() => {
    ready = true;
    start = performance.now();
    shootBtn.disabled = false;
    msg.textContent = "DRAW!";
  }, delay);

  enemyTimeout = setTimeout(() => sheriffFires(), delay + getDifficultyDelay());
}

function endRound(){
  shootBtn.disabled = true;
  resetBtn.style.display = "inline-block";
}

function sheriffFires(){
  if (!ready) return;
  ready = false;

  let reaction = performance.now() - start;

  setSprite("sheriff", "shoot");
  setSprite("outlaw", "hit");
  showFlash();
  playSound(gunshot);
  playSound(hitSound);

  msg.textContent = `You hesitated — DEAD MONEY! Reaction: ${reaction.toFixed(0)}ms`;
  updateScore("loss");
  endRound();
}

function outlawFires(){
  if (!ready){
    msg.textContent = "Too early! FOUL";
    setSprite("outlaw", "shoot");
    showFlash();
    playSound(gunshot);
    playSound(foulSound);
    updateScore("loss");
    endRound();
    return;
  }

  ready = false;
  clearTimeout(enemyTimeout);

  let reaction = performance.now() - start;

  setSprite("outlaw", "shoot");
  setSprite("sheriff", "hit");
  showFlash();
  playSound(gunshot);
  playSound(hitSound);

  msg.textContent = `NICE SHOT! Reaction: ${reaction.toFixed(0)}ms`;
  updateScore("win");
  endRound();
}

startBtn.onclick = startDuel;
shootBtn.onclick = outlawFires;
resetBtn.onclick = reset;

setupCharacterSelect();
