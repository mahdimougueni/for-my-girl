// ===============================
// CUSTOMIZE YOUR SURPRISE HERE
// ===============================

const GIRLFRIEND_NAME = "Her Name"; // Not currently displayed on screen, but available if you want to use it in text below.

// Your WhatsApp deep link. Easiest way to get this:
// 1. Open WhatsApp on your phone
// 2. Go to the chat with her
// 3. Tap her name > Export Chat, OR just use: https://wa.me/<countrycode><number>
//    Example: https://wa.me/15551234567  (no + , no spaces, no leading zero)
const WHATSAPP_LINK = "https://wa.me/603107916";

// The 5 quiz questions. Each has a question, an array of answers (label only —
// they don't affect the outcome, they're just for the experience),
// and a short "reaction" line shown briefly after she answers.
const QUESTIONS = [
  {
    question: "What do you think I love most about you?",
    answers: ["Your smile", "Your personality", "The way you make me feel", "Everything"],
    reaction: "TABI3TE L7ALE EVERYTHING."
  },
  {
    question: "If our story was a movie, what would it be?",
    answers: ["A love story", "A beautiful accident", "A second chance", "A story without an ending"],
    reaction: "3LACHE 7ASSITAK KHSSARTI HADRA HHHH"
  },
  {
    question: "What do you think I want most?",
    answers: ["More memories with you", "More conversations", "More time together", "You"],
    reaction: "ILA GALTE BGHITE CHI HAJA KHRA MN GHIRAK ANKONE KEDABE."
  },
  {
    question: "If I could give you one thing right now, what would it be?",
    answers: ["My whole heart", "A moment frozen in time", "A promise", "Something you'll never forget"],
    reaction: "I PROMISE..."
  },
  {
    question: "Are you ready to discover what's waiting for you?",
    answers: ["Yes", "Of course", "Tell me", "I'm ready"],
    reaction: "NEXT..."
  }
];

// The "calculating" sequence shown right after the last question.
// Each line appears one after another.
const CALCULATING_STEPS = [
  { text: "Calculating your result...", wait: 2000 },
  { text: "Result found.", wait: 1400 }
];

// The emotional reveal screen — shown line by line before the WhatsApp screen.
const RESULT_LINES = [
  "You're the reason behind this.",
  "Actually... this was never really a quiz.",
  "I just wanted to give you a little moment that belongs only to you.",
  "And there's one more thing waiting for you."
];

// The tiny hidden secret message on the final screen.
const SECRET_MESSAGE = "Thank you for being part of my story.";

// ===============================
// END CUSTOMIZATION
// ===============================


document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     Screen navigation helper
  --------------------------------------------------------- */
  const screens = {
    intro: document.getElementById('screen-intro'),
    quiz: document.getElementById('screen-quiz'),
    calc: document.getElementById('screen-calc'),
    result: document.getElementById('screen-result'),
    final: document.getElementById('screen-final'),
  };

  function goToScreen(name) {
    Object.values(screens).forEach(s => {
      if (s.classList.contains('screen--active')) {
        s.classList.add('screen--leaving');
        s.classList.remove('screen--active');
        setTimeout(() => s.classList.remove('screen--leaving'), 900);
      }
    });
    requestAnimationFrame(() => {
      setTimeout(() => {
        screens[name].classList.add('screen--active');
      }, 60);
    });
  }

  /* ---------------------------------------------------------
     WhatsApp link wiring
  --------------------------------------------------------- */
  document.getElementById('whatsappBtn').setAttribute('href', WHATSAPP_LINK);

  /* ---------------------------------------------------------
     Intro -> Start
  --------------------------------------------------------- */
  document.getElementById('startBtn').addEventListener('click', () => {
    goToScreen('quiz');
    setTimeout(renderQuestion, 700);
  });

  /* ---------------------------------------------------------
     Quiz logic
  --------------------------------------------------------- */
  let currentQuestion = 0;

  const questionText = document.getElementById('questionText');
  const answersWrap = document.getElementById('answersWrap');
  const reactionText = document.getElementById('reactionText');
  const progressFill = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');
  const quizCard = document.getElementById('quizCard');

  function renderQuestion() {
    const q = QUESTIONS[currentQuestion];
    const total = QUESTIONS.length;

    // progress
    const pct = (currentQuestion / total) * 100;
    progressFill.style.width = pct + '%';
    progressLabel.textContent = pad(currentQuestion + 1) + ' / ' + pad(total);

    // reset card animation
    quizCard.style.animation = 'none';
    void quizCard.offsetWidth;
    quizCard.style.animation = '';

    questionText.textContent = q.question;
    answersWrap.innerHTML = '';
    reactionText.textContent = '';
    reactionText.classList.remove('reaction-text--visible');

    q.answers.forEach((label) => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.type = 'button';
      btn.textContent = label;
      btn.addEventListener('click', () => selectAnswer(btn, q));
      answersWrap.appendChild(btn);
    });
  }

  function pad(n) {
    return n < 10 ? '0' + n : '' + n;
  }

  function selectAnswer(btn, q) {
    // lock further clicks
    const allBtns = answersWrap.querySelectorAll('.answer-btn');
    allBtns.forEach(b => b.disabled = true);
    btn.classList.add('answer-btn--selected');

    // show reaction
    reactionText.textContent = q.reaction;
    requestAnimationFrame(() => reactionText.classList.add('reaction-text--visible'));

    setTimeout(() => {
      currentQuestion++;
      if (currentQuestion < QUESTIONS.length) {
        renderQuestion();
      } else {
        // finished quiz
        progressFill.style.width = '100%';
        progressLabel.textContent = pad(QUESTIONS.length) + ' / ' + pad(QUESTIONS.length);
        setTimeout(() => {
          goToScreen('calc');
          runCalculatingSequence();
        }, 900);
      }
    }, 1500);
  }

  /* ---------------------------------------------------------
     Calculating sequence
  --------------------------------------------------------- */
  const calcText = document.getElementById('calcText');

  function runCalculatingSequence() {
    let i = 0;

    function step() {
      if (i >= CALCULATING_STEPS.length) {
        setTimeout(() => {
          goToScreen('result');
          runResultSequence();
        }, 600);
        return;
      }
      const s = CALCULATING_STEPS[i];
      calcText.style.opacity = 0;
      setTimeout(() => {
        calcText.textContent = s.text;
        calcText.style.opacity = 1;
        i++;
        setTimeout(step, s.wait);
      }, 300);
    }
    step();
  }

  /* ---------------------------------------------------------
     Result / emotional reveal sequence
  --------------------------------------------------------- */
  const resultLineEls = [
    document.getElementById('resultLine1'),
    document.getElementById('resultLine2'),
    document.getElementById('resultLine3'),
    document.getElementById('resultLine4'),
  ];

  function runResultSequence() {
    resultLineEls.forEach((el, idx) => {
      el.textContent = RESULT_LINES[idx] || '';
      el.classList.remove('result-line--visible');
    });

    let delay = 400;
    resultLineEls.forEach((el, idx) => {
      setTimeout(() => {
        el.classList.add('result-line--visible');
      }, delay);
      delay += 1500;
    });

    setTimeout(() => {
      goToScreen('final');
    }, delay + 600);
  }

  /* ---------------------------------------------------------
     Secret reveal
  --------------------------------------------------------- */
  const secretTrigger = document.getElementById('secretTrigger');
  const secretText = document.getElementById('secretText');
  secretText.textContent = SECRET_MESSAGE;

  secretTrigger.addEventListener('click', () => {
    secretText.classList.toggle('secret-text--visible');
  });

  /* ---------------------------------------------------------
     Music toggle (optional — works even without a file present)
  --------------------------------------------------------- */
  const musicToggle = document.getElementById('musicToggle');
  const bgMusic = document.getElementById('bgMusic');
  let musicPlaying = false;

  musicToggle.addEventListener('click', () => {
    if (!musicPlaying) {
      bgMusic.play().then(() => {
        musicPlaying = true;
        musicToggle.classList.add('music-toggle--playing');
      }).catch(() => {
        // No music file present, or autoplay restrictions — fail silently.
      });
    } else {
      bgMusic.pause();
      musicPlaying = false;
      musicToggle.classList.remove('music-toggle--playing');
    }
  });

  /* ---------------------------------------------------------
     Ambient floating particles
  --------------------------------------------------------- */
  const particlesWrap = document.getElementById('particles');
  const PARTICLE_COUNT = window.innerWidth < 500 ? 14 : 22;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    createParticle(true);
  }

  function createParticle(initial) {
    const el = document.createElement('div');
    el.className = 'particle';

    const size = 3 + Math.random() * 5;
    const left = Math.random() * 100;
    const duration = 10 + Math.random() * 14;
    const drift = (Math.random() - 0.5) * 80;
    const delay = initial ? Math.random() * duration : 0;

    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = left + 'vw';
    el.style.setProperty('--drift', drift + 'px');
    el.style.animationDuration = duration + 's';
    el.style.animationDelay = '-' + delay + 's';

    particlesWrap.appendChild(el);
  }

});
