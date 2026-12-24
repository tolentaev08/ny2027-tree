const treeStageEl = document.getElementById("treeStage");
const treeCanvas = document.getElementById("treeCanvas");
const treeCtx = treeCanvas.getContext("2d");
const groundEl = document.getElementById("ground");
const spinBtn = document.getElementById("spinBtn");
const speedBtn = document.getElementById("speedBtn");
const soundBtn = document.getElementById("soundBtn");
const resetGroundBtn = document.getElementById("resetGroundBtn");
const modeBtn = document.getElementById("modeBtn");
const randomWishBtn = document.getElementById("randomWishBtn");
const letterCard = document.getElementById("letterCard");
const wishTag = document.getElementById("wishTag");
const letterSeal = document.getElementById("letterSeal");
const wishTitle = document.getElementById("wishTitle");
const wishText = document.getElementById("wishText");
const nameInput = document.getElementById("nameInput");
const openByNameBtn = document.getElementById("openByNameBtn");
const lookupHint = document.getElementById("lookupHint");
const customInput = document.getElementById("customInput");
const addWishBtn = document.getElementById("addWishBtn");
const wishList = document.getElementById("wishList");

const STORAGE_CLAIMED_KEY = "ny2027_claimed_letters_v9";
const STORAGE_GIFTS_KEY = "ny2027_gifts_letters_v9";

const defaultGifts = [
  {
    id: 1,
    recipient: "Толыбай",
    colorName: "Қызыл",
    title: "Папаға арналған хат",
    desc: "Папа, 2027 жыл сізге зор денсаулық, сарқылмас күш-қуат пен береке әкелсін. Үйіміздің тірегі болып, әрқашан аман жүріңіз!",
    color: "#ff595e",
    yRatio: 0.78,
    angleOffset: 0.25,
    radiusRatio: 0.78
  },
  {
    id: 2,
    recipient: "Төремұрат",
    colorName: "Сары",
    title: "Ініме арналған хат",
    desc: "Інім, 2027 жылда батыл қадамдар жасап, жаңа жетістіктерді бағындыр. Денің сау, жолың ашық болсын!",
    color: "#ffca3a",
    yRatio: 0.56,
    angleOffset: 1.35,
    radiusRatio: 0.74
  },
  {
    id: 3,
    recipient: "Абдулла",
    colorName: "Көк",
    title: "Ініме арналған хат",
    desc: "Інім, жаңа жылда сәттілік серік болып, бастаған ісіңнің бәрі оңынан келсін. Көңілің көтеріңкі, болашағың жарқын болсын!",
    color: "#1982c4",
    yRatio: 0.67,
    angleOffset: 2.45,
    radiusRatio: 0.76
  },
  {
    id: 4,
    recipient: "Гүлжан",
    colorName: "Жасыл",
    title: "Мамаға арналған хат",
    desc: "Мама, жаңа жылда жүзіңізден күлкі кетпесін, көңіліңіз жайлы, деніңіз сау болсын. Біздің қуанышымыз бен жылуымыз болып жүре беріңіз!",
    color: "#8ac926",
    yRatio: 0.44,
    angleOffset: 3.45,
    radiusRatio: 0.72
  },
  {
    id: 5,
    recipient: "Свежий",
    colorName: "Күлгін",
    title: "Әпкеме арналған хат",
    desc: "Әпке, 2027-де барлық жоспарың оңай орындалып, ойлаған мақсаттарыңа жете бер. Жаңа жыл жақсылық пен шабытқа толы болсын!",
    color: "#c77dff",
    yRatio: 0.31,
    angleOffset: 4.55,
    radiusRatio: 0.67
  },
  {
    id: 6,
    recipient: "Бағдат",
    colorName: "Көгілдір",
    title: "Сіңіліме арналған хат",
    desc: "Сіңілім, жаңа жылда оқуың сәтті, армандарың асқақ болсын. Әр күнің қызыққа, достық пен қуанышқа толсын!",
    color: "#4cc9f0",
    yRatio: 0.87,
    angleOffset: 5.5,
    radiusRatio: 0.8
  }
];

let gifts = JSON.parse(localStorage.getItem(STORAGE_GIFTS_KEY) || "null") || defaultGifts.map((g) => ({ ...g }));
gifts = gifts.map((g, i) => ({
  ...defaultGifts[i],
  ...g,
  yRatio: defaultGifts[i]?.yRatio ?? 0.6,
  angleOffset: defaultGifts[i]?.angleOffset ?? i,
  radiusRatio: defaultGifts[i]?.radiusRatio ?? 0.75
}));

let claimedGifts = JSON.parse(localStorage.getItem(STORAGE_CLAIMED_KEY) || "[]");
let groundedGiftIds = [];
let activeGiftId = null;
let isSpinning = true;
let isSoundOn = true;
let spinAngle = 0;
let speedMultiplier = 1;
let confettiParticles = [];
let hitTargets = [];
let audioCtx = null;

const speeds = [
  { mult: 1, label: "Жылдамдық: 1x" },
  { mult: 2.1, label: "Жылдамдық: 2x" },
  { mult: 0.45, label: "Жылдамдық: 0.5x" }
];
let speedIdx = 0;

const modes = [
  { key: "blink", label: "Гирлянда: Жыпылық" },
  { key: "wave", label: "Гирлянда: Толқын" },
  { key: "off", label: "Гирлянда: Өшірулі" }
];
let modeIdx = 0;

const branchSeeds = Array.from({ length: 16 }, (_, i) => ({
  lenJitter: 0.86 + ((i * 37) % 100) / 340
}));

function playChime(type) {
  if (!isSoundOn) return;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const notes = type === "open" ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 440];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      gain.gain.setValueAtTime(0.001, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.065 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.28);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.3);
    });
  } catch (_) {}
}

function saveClaimed(id) {
  if (!claimedGifts.includes(id)) {
    claimedGifts.push(id);
    localStorage.setItem(STORAGE_CLAIMED_KEY, JSON.stringify(claimedGifts));
  }
}

function saveGifts() {
  localStorage.setItem(STORAGE_GIFTS_KEY, JSON.stringify(gifts));
}

function spawnConfetti(originColor) {
  const canvas = document.getElementById("confettiCanvas");
  const colors = [originColor, "#ffd166", "#2ec4b6", "#ffffff", "#ff595e"];
  for (let i = 0; i < 65; i++) {
    confettiParticles.push({
      x: canvas.width * (0.35 + Math.random() * 0.3),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 9,
      vy: -3 - Math.random() * 7,
      size: 4 + Math.random() * 5,
      color: colors[i % colors.length],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      life: 1
    });
  }
}

function initConfetti() {
  const canvas = document.getElementById("confettiCanvas");
  const ctx = canvas.getContext("2d");

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiParticles = confettiParticles.filter((p) => p.life > 0.02);
    for (const p of confettiParticles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.rot += p.vRot;
      p.life *= 0.975;

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  tick();
}

function renderGiftList() {
  wishList.innerHTML = "";
  gifts.forEach((gift) => {
    const li = document.createElement("li");
    const isOpened = claimedGifts.includes(gift.id);
    li.textContent = isOpened
      ? `✉️ ${gift.recipient} (${gift.colorName}): ашылды`
      : `🎄 ${gift.recipient} (${gift.colorName})`;
    li.style.opacity = isOpened ? "1" : "0.78";
    li.style.cursor = "pointer";
    li.addEventListener("click", () => dropAndOpenGift(gift));
    wishList.appendChild(li);
  });
}

function renderGround() {
  groundEl.innerHTML = "";
  if (groundedGiftIds.length === 0) {
    const hint = document.createElement("span");
    hint.className = "ground-placeholder";
    hint.textContent = "Шыршадағы ойыншықты бас — сол жерге түсіп, хат ашылады";
    groundEl.appendChild(hint);
    return;
  }

  gifts.forEach((gift) => {
    if (!groundedGiftIds.includes(gift.id)) return;
    const isOpened = claimedGifts.includes(gift.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "envelope-btn";
    if (isOpened) btn.classList.add("open");
    if (activeGiftId === gift.id) btn.classList.add("active");
    btn.style.setProperty("--env-color", gift.color);
    btn.title = `${gift.recipient} хатын ашу`;
    btn.setAttribute("aria-label", `${gift.recipient} хатын ашу`);

    const icon = document.createElement("span");
    icon.className = "envelope-icon";
    icon.textContent = isOpened ? "📩" : "✉️";
    btn.appendChild(icon);

    const label = document.createElement("span");
    label.className = "envelope-label";
    label.textContent = gift.recipient;
    btn.appendChild(label);

    btn.addEventListener("click", () => openLetter(gift));
    groundEl.appendChild(btn);
  });
}

function openLetter(gift) {
  activeGiftId = gift.id;
  saveClaimed(gift.id);

  letterCard.classList.remove("opened");
  void letterCard.offsetWidth;
  letterCard.classList.add("opened");

  wishTag.textContent = `Хат ашылды · ${gift.recipient} (${gift.colorName})`;
  letterSeal.textContent = "📩";
  wishTitle.textContent = gift.title;
  wishText.textContent = gift.desc;
  if (nameInput) nameInput.value = gift.recipient;
  if (lookupHint) lookupHint.textContent = `${gift.recipient} (${gift.colorName} шар) хаты ашылды.`;

  playChime("open");
  spawnConfetti(gift.color);
  renderGiftList();
  renderGround();
}

function spawnFallingGift(gift, idx, startX, startY, onLanded) {
  const stageRect = treeStageEl.getBoundingClientRect();
  const canvasRect = treeCanvas.getBoundingClientRect();

  const sx = (canvasRect.left - stageRect.left) + (startX / treeCanvas.width) * canvasRect.width;
  const sy = (canvasRect.top - stageRect.top) + (startY / treeCanvas.height) * canvasRect.height;
  const endX = stageRect.width * ((idx + 0.5) / gifts.length);

  const el = document.createElement("div");
  el.className = "falling-gift";
  el.style.background = `radial-gradient(circle at 30% 28%, #ffffff 0%, ${gift.color} 52%, #111 100%)`;
  el.style.boxShadow = `0 0 22px ${gift.color}`;
  el.style.setProperty("--start-x", `${sx}px`);
  el.style.setProperty("--start-y", `${sy}px`);
  el.style.setProperty("--end-x", `${endX}px`);
  treeStageEl.appendChild(el);

  el.addEventListener("animationend", () => {
    el.remove();
    if (!groundedGiftIds.includes(gift.id)) {
      groundedGiftIds.push(gift.id);
      groundedGiftIds.sort((a, b) => a - b);
    }
    renderGround();
    if (typeof onLanded === "function") onLanded();
  });
}

function dropAndOpenGift(gift, customCoords) {
  const idx = gifts.findIndex((g) => g.id === gift.id);
  if (groundedGiftIds.includes(gift.id)) {
    openLetter(gift);
    return;
  }

  const hit = customCoords || hitTargets.find((t) => t.id === gift.id);
  const startX = hit ? hit.x : treeCanvas.width * 0.5;
  const startY = hit ? hit.y : treeCanvas.height * 0.55;

  if (!groundedGiftIds.includes(gift.id)) {
    groundedGiftIds.push(gift.id);
    groundedGiftIds.sort((a, b) => a - b);
  }

  playChime("drop");
  spawnFallingGift(gift, idx, startX, startY, () => {
    openLetter(gift);
  });
}

function resetGroundGifts() {
  groundedGiftIds = [];
  activeGiftId = null;
  letterCard.classList.remove("opened");
  wishTag.textContent = "Хат жабық";
  letterSeal.textContent = "✉";
  wishTitle.textContent = "Шыршадан ойыншықты бас";
  wishText.textContent = "Қызыл — Толыбай, Сары — Төремұрат, Көк — Абдулла, Жасыл — Гүлжан, Күлгін — Свежий, Көгілдір — Бағдат.";
  renderGround();
  if (lookupHint) lookupHint.textContent = "6 ойыншық қайта шыршаға ілінді.";
}

function openGiftByName() {
  if (!nameInput) return;
  const query = nameInput.value.trim().toLowerCase();
  if (!query) return;

  const matched = gifts.find((g) => g.recipient.toLowerCase() === query);
  if (matched) {
    dropAndOpenGift(matched);
  } else if (lookupHint) {
    lookupHint.textContent = "Бұл ат табылмады. Тізімнен таңдап көр.";
  }
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / spikes;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = "#ffd166";
  ctx.shadowColor = "rgba(255, 209, 102, 0.95)";
  ctx.shadowBlur = 26;
  ctx.fill();
  ctx.restore();
}

function drawAestheticTreeFrame(nowMs) {
  const w = treeCanvas.width;
  const h = treeCanvas.height;
  const cx = w * 0.5;
  const topY = 82;
  const bottomY = 540;
  const treeH = bottomY - topY;

  treeCtx.clearRect(0, 0, w, h);

  // Жылы мерекелік ореол
  const glow = treeCtx.createRadialGradient(cx, topY + treeH * 0.55, 20, cx, topY + treeH * 0.55, 265);
  glow.addColorStop(0, "rgba(255, 209, 102, 0.16)");
  glow.addColorStop(0.55, "rgba(46, 196, 182, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  treeCtx.fillStyle = glow;
  treeCtx.fillRect(0, 0, w, h);

  // Көлеңке
  const shadowGrad = treeCtx.createRadialGradient(cx, bottomY + 26, 14, cx, bottomY + 26, 190);
  shadowGrad.addColorStop(0, "rgba(0, 0, 0, 0.72)");
  shadowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  treeCtx.fillStyle = shadowGrad;
  treeCtx.beginPath();
  treeCtx.ellipse(cx, bottomY + 26, 190, 28, 0, 0, Math.PI * 2);
  treeCtx.fill();

  // Діңгек
  const trunkGrad = treeCtx.createLinearGradient(cx - 38, 0, cx + 38, 0);
  trunkGrad.addColorStop(0, "#291409");
  trunkGrad.addColorStop(0.4, "#6f3f22");
  trunkGrad.addColorStop(0.7, "#a36841");
  trunkGrad.addColorStop(1, "#241108");
  treeCtx.fillStyle = trunkGrad;
  treeCtx.beginPath();
  treeCtx.roundRect(cx - 35, bottomY - 6, 70, 54, 10);
  treeCtx.fill();

  // Қабатты қылқанды шырша
  const tiers = 12;
  for (let i = tiers - 1; i >= 0; i--) {
    const t = i / (tiers - 1);
    const tierY = topY + 24 + t * (treeH - 36);
    const baseRadiusX = 30 + Math.pow(t, 0.86) * 196;
    const baseRadiusY = 16 + t * 24;

    const needleCount = 26 + Math.round(t * 18);
    for (let n = 0; n < needleCount; n++) {
      const a = spinAngle + (n / needleCount) * Math.PI * 2 + i * 0.35;
      const depth = Math.cos(a);
      const sinA = Math.sin(a);

      const spread = baseRadiusX * (0.72 + 0.3 * branchSeeds[n % branchSeeds.length].lenJitter);
      const nx = cx + sinA * spread;
      const ny = tierY + depth * (baseRadiusY * 0.42) + Math.abs(sinA) * 10;

      const shade = 0.52 + (depth + 1) * 0.27;
      const rCol = Math.round(10 * shade);
      const gCol = Math.round(118 + depth * 56);
      const bCol = Math.round(78 + depth * 36);

      treeCtx.save();
      treeCtx.translate(nx, ny);
      treeCtx.rotate(sinA * 0.55);

      const needleGrad = treeCtx.createLinearGradient(0, -18, 0, 18);
      needleGrad.addColorStop(0, `rgb(${rCol + 20}, ${Math.min(225, gCol + 34)}, ${bCol + 20})`);
      needleGrad.addColorStop(0.6, `rgb(${rCol}, ${gCol}, ${bCol})`);
      needleGrad.addColorStop(1, "#052b1e");

      treeCtx.fillStyle = needleGrad;
      treeCtx.beginPath();
      treeCtx.ellipse(0, 0, 15 + t * 14, 7.5 + t * 5, 0, 0, Math.PI * 2);
      treeCtx.fill();

      if (t > 0.22 && depth > 0.28) {
        treeCtx.fillStyle = "rgba(235, 250, 255, 0.22)";
        treeCtx.beginPath();
        treeCtx.ellipse(-2, -4, 8 + t * 6, 2.8, 0, 0, Math.PI * 2);
        treeCtx.fill();
      }
      treeCtx.restore();
    }

    // Алтын гирлянда жібі
    if (i % 2 === 1) {
      treeCtx.save();
      treeCtx.strokeStyle = "rgba(255, 220, 130, 0.42)";
      treeCtx.lineWidth = 1.6;
      treeCtx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const frac = s / 24;
        const angle = spinAngle + frac * Math.PI * 2 + i * 0.6;
        const px = cx + Math.sin(angle) * (baseRadiusX * 0.84);
        const py = tierY + Math.cos(angle) * 14 + Math.sin(frac * Math.PI * 4) * 6;
        if (s === 0) treeCtx.moveTo(px, py);
        else treeCtx.lineTo(px, py);
      }
      treeCtx.stroke();
      treeCtx.restore();
    }

    // Шамдар
    const modeKey = modes[modeIdx].key;
    const bulbCount = 6 + i;
    const bulbColors = ["#ffd166", "#ff595e", "#4cc9f0", "#8ac926", "#c77dff"];
    for (let b = 0; b < bulbCount; b++) {
      const bAngle = spinAngle + (b / bulbCount) * Math.PI * 2 + i * 0.55;
      const depth = Math.cos(bAngle);
      if (depth < -0.15) continue;
      const bx = cx + Math.sin(bAngle) * (baseRadiusX * 0.82);
      const by = tierY + depth * 12 + 6;

      let alpha = 0.35 + (depth + 1) * 0.34;
      if (modeKey === "blink") {
        alpha *= 0.45 + 0.55 * Math.abs(Math.sin(nowMs * 0.004 + b + i));
      } else if (modeKey === "wave") {
        alpha *= 0.35 + 0.65 * Math.abs(Math.sin(nowMs * 0.003 - i * 0.7 + b * 0.4));
      } else {
        alpha = 0.16;
      }

      const col = bulbColors[(b + i) % bulbColors.length];
      treeCtx.save();
      treeCtx.globalAlpha = Math.min(1, alpha);
      treeCtx.fillStyle = col;
      treeCtx.shadowColor = col;
      treeCtx.shadowBlur = modeKey === "off" ? 0 : 14;
      treeCtx.beginPath();
      treeCtx.arc(bx, by, 4.4, 0, Math.PI * 2);
      treeCtx.fill();
      treeCtx.restore();
    }
  }

  // Жұлдыз
  drawStar(treeCtx, cx, topY - 16, 5, 34, 15, Math.sin(spinAngle * 0.75) * 0.25);

  // 6 ойыншық шар + аттары
  hitTargets = [];
  const ballsToDraw = gifts
    .map((gift, idx) => {
      const angle = spinAngle + gift.angleOffset;
      const z = Math.cos(angle);
      const y = topY + gift.yRatio * treeH;
      const tierWidth = 46 + Math.pow(gift.yRatio, 0.88) * 186;
      const x = cx + Math.sin(angle) * (tierWidth * gift.radiusRatio);
      return { gift, idx, x, y, z };
    })
    .sort((a, b) => a.z - b.z);

  for (const item of ballsToDraw) {
    const { gift, x, y, z } = item;
    if (groundedGiftIds.includes(gift.id)) continue;

    const scale = 0.78 + (z + 1) * 0.2;
    const r = 19 * scale;
    const alpha = z < -0.5 ? 0.3 : 1;

    treeCtx.save();
    treeCtx.globalAlpha = alpha;

    treeCtx.fillStyle = "#ffd166";
    treeCtx.fillRect(x - 5 * scale, y - r - 5 * scale, 10 * scale, 6 * scale);

    const ballGrad = treeCtx.createRadialGradient(
      x - r * 0.35,
      y - r * 0.35,
      r * 0.1,
      x,
      y,
      r
    );
    ballGrad.addColorStop(0, "#ffffff");
    ballGrad.addColorStop(0.42, gift.color);
    ballGrad.addColorStop(1, "#121212");

    treeCtx.fillStyle = ballGrad;
    treeCtx.shadowColor = gift.color;
    treeCtx.shadowBlur = 18;
    treeCtx.beginPath();
    treeCtx.arc(x, y, r, 0, Math.PI * 2);
    treeCtx.fill();

    treeCtx.lineWidth = 2;
    treeCtx.strokeStyle = "rgba(255,255,255,0.88)";
    treeCtx.stroke();

    // Шардың астындағы эстетикалық бейдж-аты
    if (z > -0.25) {
      treeCtx.shadowBlur = 0;
      treeCtx.font = `700 ${Math.max(10, Math.round(11 * scale))}px system-ui, sans-serif`;
      const labelW = treeCtx.measureText(gift.recipient).width + 12;
      const pillY = y + r + 13;
      treeCtx.fillStyle = "rgba(7, 19, 34, 0.78)";
      treeCtx.beginPath();
      treeCtx.roundRect(x - labelW / 2, pillY - 9, labelW, 17, 8);
      treeCtx.fill();

      treeCtx.fillStyle = "#ffffff";
      treeCtx.textAlign = "center";
      treeCtx.textBaseline = "middle";
      treeCtx.fillText(gift.recipient, x, pillY);
    }

    treeCtx.restore();

    if (z > -0.45) {
      hitTargets.push({ id: gift.id, x, y, r: r + 11 });
    }
  }
}

treeCanvas.addEventListener("click", (e) => {
  const rect = treeCanvas.getBoundingClientRect();
  const px = ((e.clientX - rect.left) / rect.width) * treeCanvas.width;
  const py = ((e.clientY - rect.top) / rect.height) * treeCanvas.height;

  for (let i = hitTargets.length - 1; i >= 0; i--) {
    const t = hitTargets[i];
    const dist = Math.hypot(px - t.x, py - t.y);
    if (dist <= t.r) {
      const gift = gifts.find((g) => g.id === t.id);
      if (gift) dropAndOpenGift(gift, t);
      return;
    }
  }
});

function animateTree(nowMs) {
  if (isSpinning) {
    spinAngle += 0.011 * speedMultiplier;
  }
  drawAestheticTreeFrame(nowMs);
  requestAnimationFrame(animateTree);
}

spinBtn.addEventListener("click", () => {
  isSpinning = !isSpinning;
  spinBtn.textContent = isSpinning ? "Айналу: Қосулы" : "Айналу: Тоқтаулы";
});

speedBtn.addEventListener("click", () => {
  speedIdx = (speedIdx + 1) % speeds.length;
  speedMultiplier = speeds[speedIdx].mult;
  speedBtn.textContent = speeds[speedIdx].label;
});

soundBtn.addEventListener("click", () => {
  isSoundOn = !isSoundOn;
  soundBtn.textContent = isSoundOn ? "Дыбыс: Қосулы" : "Дыбыс: Өшірулі";
  if (isSoundOn) playChime("open");
});

resetGroundBtn.addEventListener("click", resetGroundGifts);

modeBtn.addEventListener("click", () => {
  modeIdx = (modeIdx + 1) % modes.length;
  modeBtn.textContent = modes[modeIdx].label;
});

randomWishBtn.addEventListener("click", () => {
  const randomGift = gifts[Math.floor(Math.random() * gifts.length)];
  dropAndOpenGift(randomGift);
});

openByNameBtn.addEventListener("click", openGiftByName);

nameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") openGiftByName();
});

addWishBtn.addEventListener("click", () => {
  const raw = customInput.value.trim();
  if (!raw) return;

  const colonIdx = raw.indexOf(":");
  if (colonIdx > 0) {
    const namePart = raw.slice(0, colonIdx).trim();
    const descPart = raw.slice(colonIdx + 1).trim();
    const matched = gifts.find((g) => g.recipient.toLowerCase() === namePart.toLowerCase());
    if (matched && descPart) {
      matched.desc = descPart;
      saveGifts();
      customInput.value = "";
      openLetter(matched);
      return;
    }
  }

  const last = gifts[gifts.length - 1];
  last.desc = raw;
  saveGifts();
  customInput.value = "";
  openLetter(last);
});

customInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addWishBtn.click();
});

function updateCountdown() {
  const now = new Date();
  const target = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
  const diff = Math.max(0, target - now);

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(d).padStart(2, "0");
  document.getElementById("hours").textContent = String(h).padStart(2, "0");
  document.getElementById("minutes").textContent = String(m).padStart(2, "0");
  document.getElementById("seconds").textContent = String(s).padStart(2, "0");
}

function initSnow() {
  const canvas = document.getElementById("snowCanvas");
  const ctx = canvas.getContext("2d");
  let flakes = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    flakes = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1.2 + Math.random() * 2.8,
      speedY: 0.6 + Math.random() * 1.4,
      drift: (Math.random() - 0.5) * 0.65,
      alpha: 0.35 + Math.random() * 0.65
    }));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      f.y += f.speedY;
      f.x += f.drift;
      if (f.y > canvas.height) {
        f.y = -6;
        f.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  tick();
}

renderGiftList();
renderGround();
updateCountdown();
setInterval(updateCountdown, 1000);
initSnow();
initConfetti();
requestAnimationFrame(animateTree);