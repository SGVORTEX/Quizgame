// =========================
// 1) PAS HIER JE VRAGEN AAN
// =========================
const QUIZ_TITLE = "Mega Fun Quiz 🎯";

// tip: correctIndex wijst naar het juiste antwoord in options[]
const QUESTIONS = [
  {
    question: "Welke neidtje is beste neidtje?",
    options: ["Blije neidtje", "Gezel neidtje", "Liefste neidtje++", "allemaal"],
    correctIndex: 3,
    explanation: "ELKE NEIDTJE IS BESTE"
  },
  {
    question: "Hoe groot is neidtje poepje?",
    options: ["Giga", "Super groot", "heel groot", "enormous"],
    correctIndex: 3,
    explanation: "Neidtje poep is enormous"
  },
  {
    question: "Wanneer is neidtje geboren?",
    options: ["Gisteren", "eergisteren", "18 juni 2003", "morgen"],
    correctIndex: 2,
    explanation: "18 Juni 2003"
  },
  {
    question: "Wat vind neidtje niet leuk?",
    options: ["mij niet zien", "suzanne huis", "pipi", "kaka"],
    correctIndex: 0,
    explanation: "Neidtje word sad van mij niet zien"
  }
];

// =========================
// 2) GAME LOGIC
// =========================
const els = {
  title: document.getElementById("quizTitle"),
  qIndex: document.getElementById("qIndex"),
  qCount: document.getElementById("qCount"),
  score: document.getElementById("score"),
  bar: document.getElementById("bar"),
  question: document.getElementById("question"),
  answers: document.getElementById("answers"),
  feedback: document.getElementById("feedback"),
  nextBtn: document.getElementById("nextBtn"),
  restartBtn: document.getElementById("restartBtn"),
  card: document.getElementById("card"),
  overlay: document.getElementById("overlay"),
  resultTitle: document.getElementById("resultTitle"),
  resultText: document.getElementById("resultText"),
  finalScore: document.getElementById("finalScore"),
  finalCorrect: document.getElementById("finalCorrect"),
  finalTotal: document.getElementById("finalTotal"),
  playAgainBtn: document.getElementById("playAgainBtn"),
  closeBtn: document.getElementById("closeBtn"),
  confetti: document.getElementById("confetti"),
  soundBtn: document.getElementById("soundBtn"),
};

let order = [];
let index = 0;
let score = 0;
let correct = 0;
let locked = false;
let soundOn = true;

function shuffle(arr){
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startGame(){
  els.title.textContent = QUIZ_TITLE;
  order = shuffle(QUESTIONS.map((_, i) => i)); // random volgorde
  index = 0;
  score = 0;
  correct = 0;
  locked = false;
  els.overlay.classList.remove("show");
  render();
}

function render(){
  const total = QUESTIONS.length;
  els.qCount.textContent = `${total} vragen`;
  els.qIndex.textContent = `Vraag ${index + 1}`;
  els.score.textContent = String(score);
  els.bar.style.width = `${Math.round((index / total) * 100)}%`;

  els.feedback.innerHTML = "";
  els.nextBtn.disabled = true;

  locked = false;

  const q = QUESTIONS[order[index]];
  els.question.textContent = q.question;

  els.answers.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.type = "button";
    btn.textContent = `${i + 1}. ${opt}`;

    // glow effect cursor position
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * 100;
      const my = ((e.clientY - r.top) / r.height) * 100;
      btn.style.setProperty("--mx", mx + "%");
      btn.style.setProperty("--my", my + "%");
    });

    btn.addEventListener("click", () => choose(i, btn));
    els.answers.appendChild(btn);
  });
}

function choose(choiceIndex, btnEl){
  if (locked) return;
  locked = true;

  const q = QUESTIONS[order[index]];
  const buttons = Array.from(els.answers.querySelectorAll(".choice"));

  buttons.forEach(b => b.disabled = true);

  const isCorrect = choiceIndex === q.correctIndex;

  // mark correct/wrong
  buttons[q.correctIndex].classList.add("correct");
  if (!isCorrect) btnEl.classList.add("wrong");

  if (isCorrect){
    correct += 1;
    score += 100;
    tag("Correct! ✅ +100", "good");
    if (q.explanation) smallText(q.explanation);
    popConfetti(18);
    beep(660, 0.06);
  } else {
    score = Math.max(0, score - 25);
    tag("Oeps! ❌ -25", "bad");
    if (q.explanation) smallText(q.explanation);
    shake();
    beep(180, 0.09);
  }

  els.score.textContent = String(score);
  els.nextBtn.disabled = false;
  els.bar.style.width = `${Math.round(((index + 1) / QUESTIONS.length) * 100)}%`;
}

function tag(text, kind){
  const t = document.createElement("span");
  t.className = `tag ${kind}`;
  t.textContent = text;
  els.feedback.appendChild(t);
}

function smallText(text){
  const s = document.createElement("span");
  s.className = "mini";
  s.textContent = text;
  els.feedback.appendChild(s);
}

function shake(){
  els.card.classList.remove("shake");
  // reflow trick
  void els.card.offsetWidth;
  els.card.classList.add("shake");
}

function next(){
  if (index < QUESTIONS.length - 1){
    index += 1;
    render();
  } else {
    finish();
  }
}

function finish(){
  els.overlay.classList.add("show");

  els.finalScore.textContent = String(score);
  els.finalCorrect.textContent = String(correct);
  els.finalTotal.textContent = String(QUESTIONS.length);

  const pct = Math.round((correct / QUESTIONS.length) * 100);
  let title = "Klaar! 🎉";
  let msg = `Je had ${correct} van ${QUESTIONS.length} correct (${pct}%).`;

  if (pct === 100) { title = "ik ben super trots 🏆"; msg += " Ongelooflijk sterk!"; popConfetti(80); }
  else if (pct >= 80) { title = "ik ben super trots 🔥"; msg += " Bijna perfect!"; popConfetti(50); }
  else if (pct >= 50) { title = "ik ben super trots 😄"; msg += " Je bent goed bezig."; popConfetti(30); }
  else { title = "ik ben super trots 💪"; msg += " Probeer nog eens!"; popConfetti(20); }

  els.resultTitle.textContent = title;
  els.resultText.textContent = msg;
  beep(520, 0.08);
  setTimeout(() => beep(780, 0.07), 120);
}

function popConfetti(count){
  els.confetti.innerHTML = "";
  els.confetti.classList.add("show");

  const colors = [
    "rgba(124,58,237,.95)",
    "rgba(6,182,212,.95)",
    "rgba(34,197,94,.95)",
    "rgba(239,68,68,.95)",
    "rgba(234,179,8,.95)",
    "rgba(255,255,255,.95)",
  ];

  for (let i = 0; i < count; i++){
    const p = document.createElement("div");
    p.className = "piece";
    p.style.left = Math.random() * 100 + "vw";
    p.style.top = (-10 - Math.random() * 30) + "px";
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = (1.1 + Math.random() * 0.9) + "s";
    p.style.width = (8 + Math.random() * 10) + "px";
    p.style.height = (10 + Math.random() * 14) + "px";
    els.confetti.appendChild(p);
  }

  setTimeout(() => {
    els.confetti.classList.remove("show");
    els.confetti.innerHTML = "";
  }, 1600);
}

// Simple beep via WebAudio (no files needed)
let audioCtx = null;
function beep(freq, duration){
  if (!soundOn) return;
  try{
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.value = freq;

    g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + duration + 0.03);
  } catch {
    // ignore audio errors
  }
}

// Keyboard shortcuts: 1-4 kiezen, Enter = next
window.addEventListener("keydown", (e) => {
  if (els.overlay.classList.contains("show")){
    if (e.key === "Escape") els.overlay.classList.remove("show");
    return;
  }

  const n = parseInt(e.key, 10);
  if (!Number.isNaN(n) && n >= 1 && n <= 4){
    const btn = els.answers.querySelectorAll(".choice")[n - 1];
    if (btn && !btn.disabled) btn.click();
  }

  if (e.key === "Enter" && !els.nextBtn.disabled){
    next();
  }
});

els.nextBtn.addEventListener("click", next);
els.restartBtn.addEventListener("click", startGame);
els.playAgainBtn.addEventListener("click", startGame);
els.closeBtn.addEventListener("click", () => els.overlay.classList.remove("show"));

els.soundBtn.addEventListener("click", async () => {
  soundOn = !soundOn;
  els.soundBtn.textContent = soundOn ? "🔊 Aan" : "🔇 Uit";
  // iOS/Chrome sometimes require resume on interaction
  if (soundOn && audioCtx && audioCtx.state === "suspended"){
    try{ await audioCtx.resume(); } catch {}
  }
});

startGame();
