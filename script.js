const snowContainer = document.querySelector(".snow");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const snowflakeCount = prefersReducedMotion ? 0 : 38;

for (let index = 0; index < snowflakeCount; index += 1) {
  const snowflake = document.createElement("span");
  const size = 5 + Math.random() * 5;
  snowflake.className = "snowflake";
  snowflake.style.left = `${Math.random() * 100}%`;
  snowflake.style.width = `${size}px`;
  snowflake.style.height = `${size}px`;
  snowflake.style.animationDuration = `${8 + Math.random() * 12}s`;
  snowflake.style.animationDelay = `${Math.random() * -18}s`;
  snowflake.style.opacity = `${(0.2 + Math.random() * 0.6) * 0.7}`;
  snowContainer.append(snowflake);
}

const leafColors = ["#d39145", "#ba5743", "#e0b25b", "#9f4439"];
const leafCount = prefersReducedMotion ? 0 : 14;

for (let index = 0; index < leafCount; index += 1) {
  const leaf = document.createElement("span");
  const size = 12 + Math.random() * 7;
  leaf.className = "falling-leaf";
  leaf.style.left = `${Math.random() * 100}%`;
  leaf.style.width = `${size}px`;
  leaf.style.height = `${size * 1.35}px`;
  leaf.style.animationDuration = `${14 + Math.random() * 12}s`;
  leaf.style.animationDelay = `${Math.random() * -24}s`;
  leaf.style.opacity = `${(0.45 + Math.random() * 0.35) * 0.7}`;
  leaf.style.setProperty("--leaf-color", leafColors[index % leafColors.length]);
  snowContainer.append(leaf);
}

const copyButton = document.querySelector(".copy-button");
const copyLabel = document.querySelector(".copy-label");
const toast = document.querySelector(".toast");
const greetingText = `Selamat Natal 2026 & Tahun Baru 2027

Keluarga yang kami kasihi,

Di momen Natal ini, kiranya kasih itu tinggal di rumah kita masing-masing, memberi kekuatan, kesehatan, dan damai sejahtera.

Jangan tinggalkan Tuhan, dan jangan saling meninggalkan. Berbeda pendapat boleh, putus persaudaraan jangan.

Semoga di tahun yang penuh sukacita dan penuh kasih ini, kita saling memaafkan

Selamat Natal 2026 dan Tahun Baru 2027. Tuhan Yesus memberkati. Horas !!!

Salam kasih,
J. Situmorang & D. br. Manalu`;
let toastTimeout;
let copyLabelTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 3000);
}

const album = document.querySelector(".album");
const albumSlides = Array.from(document.querySelectorAll(".album-slide"));
const albumDots = Array.from(document.querySelectorAll(".album-dots button"));
const albumPlayButton = document.querySelector(".album-play");
const albumCount = document.querySelector(".album-count");
let activeSlide = 0;
let albumTimer;
const slideAnimations = new WeakMap();

function animateSlidePosition(slide, previousRect) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !slide.animate) {
    return;
  }

  slideAnimations.get(slide)?.cancel();
  const currentRect = slide.getBoundingClientRect();
  const currentTransform = slide.classList.contains("is-active")
    ? "scale(1.015) translateY(-2px)"
    : "scale(0.93)";
  const offsetX =
    previousRect.left + previousRect.width / 2 - (currentRect.left + currentRect.width / 2);
  const offsetY =
    previousRect.top + previousRect.height / 2 - (currentRect.top + currentRect.height / 2);

  const animation = slide.animate(
    [
      {
        transform: `translate(${offsetX}px, ${offsetY}px) scale(${previousRect.width / currentRect.width}, ${previousRect.height / currentRect.height})`,
      },
      { transform: currentTransform },
    ],
    {
      duration: 2550,
      easing: "cubic-bezier(0.22, 0.68, 0, 1)",
    },
  );
  slideAnimations.set(slide, animation);
  animation.onfinish = () => {
    if (slideAnimations.get(slide) === animation) {
      slideAnimations.delete(slide);
    }
  };
}

function showSlide(index) {
  const nextIndex = (index + albumSlides.length) % albumSlides.length;
  const outgoingSlide = albumSlides[activeSlide];
  const incomingSlide = albumSlides[nextIndex];
  const isAdjacent =
    nextIndex !== activeSlide &&
    (nextIndex === (activeSlide + 1) % albumSlides.length ||
      nextIndex === (activeSlide + albumSlides.length - 1) % albumSlides.length);
  const outgoingRect = isAdjacent ? outgoingSlide.getBoundingClientRect() : null;
  const incomingRect = isAdjacent ? incomingSlide.getBoundingClientRect() : null;

  activeSlide = nextIndex;
  const previousSlide = (activeSlide + albumSlides.length - 1) % albumSlides.length;
  const nextSlide = (activeSlide + 1) % albumSlides.length;
  albumCount.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(albumSlides.length).padStart(2, "0")}`;

  albumSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === activeSlide);
    slide.classList.toggle("is-prev", slideIndex === previousSlide);
    slide.classList.toggle("is-next", slideIndex === nextSlide);
    slide.setAttribute("aria-hidden", String(slideIndex !== activeSlide));
  });

  albumDots.forEach((dot, dotIndex) => {
    if (dotIndex === activeSlide) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });

  if (outgoingRect && incomingRect) {
    animateSlidePosition(outgoingSlide, outgoingRect);
    animateSlidePosition(incomingSlide, incomingRect);
  }
}

function startAlbum() {
  window.clearInterval(albumTimer);
  albumTimer = window.setInterval(() => showSlide(activeSlide + 1), 5000);
  albumPlayButton.textContent = "Jeda album";
  albumPlayButton.setAttribute("aria-pressed", "true");
}

function pauseAlbum() {
  window.clearInterval(albumTimer);
  albumPlayButton.textContent = "Putar album";
  albumPlayButton.setAttribute("aria-pressed", "false");
}

document.querySelector(".album-previous").addEventListener("click", () => {
  showSlide(activeSlide - 1);
});
document.querySelector(".album-next").addEventListener("click", () => {
  showSlide(activeSlide + 1);
});
albumDots.forEach((dot, index) => {
  dot.addEventListener("click", () => showSlide(index));
});
albumPlayButton.addEventListener("click", () => {
  if (albumPlayButton.getAttribute("aria-pressed") === "true") {
    pauseAlbum();
  } else {
    startAlbum();
  }
});
album.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showSlide(activeSlide - 1);
  if (event.key === "ArrowRight") showSlide(activeSlide + 1);
});
showSlide(0);
if (prefersReducedMotion) {
  pauseAlbum();
} else {
  startAlbum();
}

const backgroundAudio = document.querySelector(".background-audio");
const musicButton = document.querySelector(".music-toggle");
const musicStatus = document.querySelector(".music-status");

function updateMusicButton(isPlaying) {
  musicButton.setAttribute("aria-pressed", String(isPlaying));
  musicButton.setAttribute("aria-label", isPlaying ? "Jeda musik" : "Putar musik");
  musicButton.querySelector("[aria-hidden='true']").textContent = isPlaying ? "Ⅱ" : "▶";
  musicStatus.textContent = isPlaying ? "Musik diputar" : "Putar musik";
}

async function playMusic() {
  try {
    await backgroundAudio.play();
  } catch (error) {
    updateMusicButton(false);
    if (error.name === "NotAllowedError") {
      showToast("Browser memblokir autoplay. Tekan Putar musik untuk mendengarkan.");
    } else {
      musicStatus.textContent = "Audio tidak tersedia";
      showToast("Musik tidak dapat diputar di browser ini.");
    }
  }
}

backgroundAudio.addEventListener("play", () => updateMusicButton(true));
backgroundAudio.addEventListener("pause", () => updateMusicButton(false));
musicButton.addEventListener("click", () => {
  if (backgroundAudio.paused) {
    void playMusic();
  } else {
    backgroundAudio.pause();
  }
});

const envelopeScreen = document.querySelector(".envelope-screen");
const envelopeButton = document.querySelector(".envelope-trigger");
const pageContent = document.querySelector("#page-content");
const greetingTitle = document.querySelector("#greeting-title");
const shareButton = document.querySelector(".share-button");

envelopeButton.addEventListener("click", () => {
  envelopeButton.disabled = true;
  envelopeButton.classList.add("is-opening");
  envelopeButton.setAttribute("aria-label", "Amplop terbuka");
  void playMusic();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const openDelay = reducedMotion ? 40 : 1200;
  const fadeDuration = reducedMotion ? 20 : 650;

  window.setTimeout(() => {
    envelopeScreen.classList.add("is-dismissed");
    window.setTimeout(() => {
      envelopeScreen.remove();
      pageContent.inert = false;
      pageContent.classList.add("is-revealed");
      greetingTitle.focus({ preventScroll: true });
    }, fadeDuration);
  }, openDelay);
});

shareButton.addEventListener("click", async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url: window.location.href });
    } catch (error) {
      if (error.name !== "AbortError") {
        showToast("Halaman tidak dapat dibagikan dari browser ini.");
      }
    }
    return;
  }

  try {
    await navigator.clipboard.writeText(window.location.href);
    showToast("Tautan halaman berhasil disalin.");
  } catch {
    showToast("Tautan halaman tidak dapat disalin dari browser ini.");
  }
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(greetingText);
    copyLabel.textContent = "Tersalin!";
    showToast("Ucapan berhasil disalin.");
  } catch {
    copyLabel.textContent = "Gagal menyalin";
    showToast("Clipboard tidak tersedia di browser ini.");
  }

  window.clearTimeout(copyLabelTimeout);
  copyLabelTimeout = window.setTimeout(() => {
    copyLabel.textContent = "Salin ucapan";
  }, 3000);
});
