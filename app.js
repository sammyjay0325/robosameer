// ==========================================
//  ROBO BOOGIE — Dancing Robot with Sound
// ==========================================

// --- State ---
let isPlaying = false;
let currentDance = 'disco';
let bpm = 120;
let soundFXEnabled = true;
let audioCtx = null;
let masterGain = null;
let beatInterval = null;
let beatCount = 0;
let quoteIndex = 0;

// --- DOM refs ---
const robot = document.getElementById('robot');
const btnPlay = document.getElementById('btnPlay');
const playIcon = document.getElementById('playIcon');
const playLabel = document.getElementById('playLabel');
const speechBubble = document.getElementById('speechBubble');
const speechText = document.getElementById('speechText');
const lightRays = document.getElementById('lightRays');
const chestLight = document.getElementById('chestLight');
const mouth = document.getElementById('mouth');
const leftEye = document.getElementById('leftEye');
const rightEye = document.getElementById('rightEye');
const bpmDisplay = document.getElementById('bpmDisplay');
const quoteText = document.getElementById('quoteText');
const soundIcon = document.getElementById('soundIcon');
const btnSound = document.getElementById('btnSound');

// --- Funny quotes ---
const quotes = [
  `"I was programmed to boogie, not to compute spreadsheets." — Robo`,
  `"My dance moves are 100% bug-free... mostly." — Robo`,
  `"ERROR 404: Chill not found. Dance mode activated." — Robo`,
  `"I don't need legs to dance... wait, I do." — Robo`,
  `"sudo make me dance --force" — Terminal`,
  `"0% battery anxiety. 100% groove." — Robo`,
  `"They told me to act natural. This IS natural." — Robo`,
  `"I bench press 404 errors for breakfast." — Robo`,
  `"My creator said 'be useful.' This counts, right?" — Robo`,
  `"Beep boop... just kidding, I speak fluent funk." — Robo`,
  `"I put the 'AI' in 'party.' Wait..." — Robo`,
  `"Loading personality.exe... Just dance moves found." — Robo`,
  `"Git commit -m 'sick moves'" — Robo`,
  `"My CPU runs at 100% when this beat drops." — Robo`,
  `"Dancing is just standing with extra steps." — Robo`,
];

const danceSpeech = {
  disco: ["🪩 Saturday Night Fe-ROBOT!", "✨ Stayin' alive, stayin' alive!", "🕺 Disco inferno, baby!"],
  robot: ["🤖 Doing the robot... ironically.", "⚙️ This move was pre-installed.", "🔧 Factory default dance."],
  floss: ["💃 Is this still cool? Asking for a friend.", "🦾 My servos were MADE for this!", "💫 Flossing.exe running..."],
  crazy: ["🤪 MALFUNCTION! MALFUNCTION! Just kidding.", "⚡ Maximum overdrive engaged!", "🔥 WARNING: Dance floor overheating!"],
};

// --- Floor tile colors ---
const tileColors = [
  'var(--neon-pink)', 'var(--neon-blue)', 'var(--neon-purple)',
  'var(--neon-green)', 'var(--neon-yellow)', 'var(--neon-orange)',
];

// --- Init sparkles ---
function createSparkles() {
  const container = document.getElementById('sparkles');
  for (let i = 0; i < 30; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = Math.random() * 100 + '%';
    sparkle.style.top = Math.random() * 100 + '%';
    sparkle.style.animationDelay = Math.random() * 3 + 's';
    sparkle.style.animationDuration = (1.5 + Math.random() * 2) + 's';
    sparkle.style.background = tileColors[Math.floor(Math.random() * tileColors.length)];
    sparkle.style.width = (2 + Math.random() * 4) + 'px';
    sparkle.style.height = sparkle.style.width;
    container.appendChild(sparkle);
  }
}
createSparkles();

// ===========================
//  AUDIO ENGINE (Web Audio)
// ===========================

function initAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.35;
  masterGain.connect(audioCtx.destination);
}

// Simple synth note
function playNote(freq, duration, type = 'square', volume = 0.3, delay = 0) {
  if (!audioCtx || !soundFXEnabled) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + duration);
}

// Noise burst for percussion
function playNoise(duration, volume = 0.15, delay = 0) {
  if (!audioCtx || !soundFXEnabled) return;
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1);
  }
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(volume, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(audioCtx.currentTime + delay);
}

// Kick drum
function playKick(delay = 0) {
  if (!audioCtx || !soundFXEnabled) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, audioCtx.currentTime + delay);
  osc.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + delay + 0.15);
  gain.gain.setValueAtTime(0.6, audioCtx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 0.15);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(audioCtx.currentTime + delay);
  osc.stop(audioCtx.currentTime + delay + 0.15);
}

// --- Beat patterns ---
const beatPatterns = {
  disco: (beatTime) => {
    const beatInMeasure = beatCount % 8;
    // Kick on 1, 3, 5, 7
    if (beatInMeasure % 2 === 0) playKick();
    // Hi-hat on every beat
    playNoise(0.05, 0.08);
    // Snare on 2, 6
    if (beatInMeasure === 2 || beatInMeasure === 6) playNoise(0.1, 0.2);
    // Bass notes
    const bassNotes = [110, 110, 130.81, 130.81, 146.83, 146.83, 130.81, 130.81];
    playNote(bassNotes[beatInMeasure], beatTime * 0.8, 'sawtooth', 0.12);
    // Melody — funky disco riff
    const melodyNotes = [523.25, 0, 659.25, 0, 783.99, 0, 659.25, 0];
    if (melodyNotes[beatInMeasure] > 0) {
      playNote(melodyNotes[beatInMeasure], beatTime * 0.3, 'square', 0.08);
    }
  },
  robot: (beatTime) => {
    const beatInMeasure = beatCount % 8;
    // Mechanical kick
    if (beatInMeasure % 2 === 0) playKick();
    // Metallic hi-hat
    playNoise(0.03, 0.1);
    // Robotic bleep
    const bleeps = [440, 0, 523.25, 0, 440, 0, 349.23, 0];
    if (bleeps[beatInMeasure] > 0) {
      playNote(bleeps[beatInMeasure], 0.08, 'square', 0.1);
    }
    // Bass
    playNote(55 + (beatInMeasure % 4) * 10, beatTime * 0.5, 'sawtooth', 0.1);
  },
  floss: (beatTime) => {
    const beatInMeasure = beatCount % 8;
    playKick();
    if (beatInMeasure % 2 === 1) playNoise(0.08, 0.18);
    // Tropical vibe
    const melody = [659.25, 783.99, 659.25, 523.25, 587.33, 783.99, 659.25, 523.25];
    playNote(melody[beatInMeasure], beatTime * 0.4, 'triangle', 0.1);
    playNote(melody[beatInMeasure] / 4, beatTime * 0.6, 'sawtooth', 0.08);
  },
  crazy: (beatTime) => {
    const beatInMeasure = beatCount % 16;
    // Double-time kick
    if (beatInMeasure % 2 === 0) playKick();
    // Fast hi-hats
    playNoise(0.02, 0.12);
    // Snare rolls
    if (beatInMeasure % 4 === 2) playNoise(0.06, 0.22);
    // Wild melody
    const freq = 200 + Math.random() * 600;
    if (beatInMeasure % 3 === 0) {
      playNote(freq, 0.06, 'square', 0.07);
    }
    // Bass drops
    if (beatInMeasure === 0) {
      playNote(55, beatTime * 2, 'sawtooth', 0.15);
    }
  },
};

// ===========================
//  DANCE FLOOR LIGHTS
// ===========================

function lightUpFloor() {
  const tiles = document.querySelectorAll('.floor-tile');
  tiles.forEach(tile => {
    if (Math.random() > 0.4) {
      const color = tileColors[Math.floor(Math.random() * tileColors.length)];
      tile.style.background = color;
      tile.style.color = color;
      tile.classList.add('lit');
    } else {
      tile.style.background = 'rgba(180, 77, 255, 0.15)';
      tile.classList.remove('lit');
    }
  });
}

// ===========================
//  BEAT LOOP
// ===========================

function startBeatLoop() {
  const beatTime = 60 / bpm;
  const intervalMs = beatTime * 1000;

  robot.style.setProperty('--beat-duration', `${beatTime}s`);

  beatInterval = setInterval(() => {
    beatCount++;

    // Play sound pattern
    beatPatterns[currentDance](beatTime);

    // Visual beat effects
    chestLight.classList.add('beat');
    setTimeout(() => chestLight.classList.remove('beat'), intervalMs * 0.3);

    // Mouth animation
    if (beatCount % 2 === 0) {
      mouth.classList.add('singing');
      setTimeout(() => mouth.classList.remove('singing'), intervalMs * 0.4);
    }

    // Floor lights
    if (beatCount % 2 === 0) lightUpFloor();

    // Change quote periodically
    if (beatCount % 16 === 0) {
      cycleQuote();
    }

    // Random speech
    if (beatCount % 12 === 0) {
      const speeches = danceSpeech[currentDance];
      showSpeech(speeches[Math.floor(Math.random() * speeches.length)]);
    }

  }, intervalMs);
}

function stopBeatLoop() {
  clearInterval(beatInterval);
  beatInterval = null;
}

// ===========================
//  CONTROLS
// ===========================

function toggleMusic() {
  initAudio();

  if (isPlaying) {
    // Stop
    isPlaying = false;
    stopBeatLoop();
    robot.classList.remove('dancing', 'disco', 'robot-style', 'floss', 'crazy');
    lightRays.classList.remove('active');
    btnPlay.classList.remove('playing');
    playIcon.textContent = '▶';
    playLabel.textContent = 'DROP THE BEAT';
    mouth.className = 'mouth';
    leftEye.classList.remove('happy');
    rightEye.classList.remove('happy');
    showSpeech("Phew! That was fun. Hit play again! 😅");

    // Reset floor
    document.querySelectorAll('.floor-tile').forEach(tile => {
      tile.style.background = 'rgba(180, 77, 255, 0.15)';
      tile.classList.remove('lit');
    });
  } else {
    // Start
    isPlaying = true;
    beatCount = 0;
    robot.classList.add('dancing', currentDance === 'robot' ? 'robot-style' : currentDance);
    lightRays.classList.add('active');
    btnPlay.classList.add('playing');
    playIcon.textContent = '⏸';
    playLabel.textContent = 'STOP THE GROOVE';
    leftEye.classList.add('happy');
    rightEye.classList.add('happy');
    mouth.classList.add('grin');
    showSpeech("LET'S GOOOOO! 🎶🤖🎶");

    startBeatLoop();
  }
}

function setDance(dance) {
  currentDance = dance;

  // Update button states
  document.querySelectorAll('.btn-move').forEach(btn => btn.classList.remove('active'));
  document.getElementById('btn' + dance.charAt(0).toUpperCase() + dance.slice(1)).classList.add('active');

  if (isPlaying) {
    // Swap dance class
    robot.classList.remove('disco', 'robot-style', 'floss', 'crazy');
    robot.classList.add(dance === 'robot' ? 'robot-style' : dance);

    // Restart beat loop for timing
    stopBeatLoop();
    beatCount = 0;
    startBeatLoop();

    // Announce
    const speeches = danceSpeech[dance];
    showSpeech(speeches[Math.floor(Math.random() * speeches.length)]);
  }
}

function setTempo(value) {
  bpm = parseInt(value);
  bpmDisplay.textContent = bpm + ' BPM';

  if (isPlaying) {
    stopBeatLoop();
    startBeatLoop();
  }

  // Fun messages at extremes
  if (bpm >= 180) showSpeech("🔥 TOO FAST! My circuits are melting!");
  else if (bpm <= 70) showSpeech("🐌 Slooow mootion robo groooove...");
}

function toggleSoundFX() {
  soundFXEnabled = !soundFXEnabled;
  soundIcon.textContent = soundFXEnabled ? '🔊' : '🔇';
  btnSound.classList.toggle('muted', !soundFXEnabled);
  showSpeech(soundFXEnabled ? "🔊 Sound ON! Let me hear it!" : "🔇 Silent disco mode... eerie.");
}

// ===========================
//  HELPERS
// ===========================

function showSpeech(text) {
  speechText.textContent = text;
  speechBubble.style.transform = 'scale(1.05)';
  setTimeout(() => speechBubble.style.transform = '', 200);
}

function cycleQuote() {
  quoteIndex = (quoteIndex + 1) % quotes.length;
  const bar = document.getElementById('quoteBar');
  bar.style.opacity = '0';
  setTimeout(() => {
    quoteText.textContent = quotes[quoteIndex];
    bar.style.opacity = '1';
  }, 300);
}

// Rotate quotes even when not playing
setInterval(() => {
  if (!isPlaying) cycleQuote();
}, 5000);

// --- Eye tracking (follows mouse) ---
document.addEventListener('mousemove', (e) => {
  if (isPlaying) return; // Happy eyes while dancing

  const pupils = document.querySelectorAll('.pupil');
  pupils.forEach(pupil => {
    const eye = pupil.parentElement;
    const rect = eye.getBoundingClientRect();
    const eyeCenterX = rect.left + rect.width / 2;
    const eyeCenterY = rect.top + rect.height / 2;

    const angle = Math.atan2(e.clientY - eyeCenterY, e.clientX - eyeCenterX);
    const distance = Math.min(4, Math.hypot(e.clientX - eyeCenterX, e.clientY - eyeCenterY) / 30);

    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    pupil.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
  });
});

// --- Keyboard shortcut ---
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    toggleMusic();
  }
});

// --- Initial setup ---
showSpeech("Click \"DROP THE BEAT\" to see me groove! 🎵");
