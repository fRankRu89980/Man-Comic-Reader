// Player dei crediti con controlli personalizzati e fallback nativo.
(function () {
  "use strict";

  const card = document.getElementById("credits-player-card");
  const video = document.getElementById("credits-video-player");
  const controls = card?.querySelector(".theme-song-player-shell");
  const playButton = document.getElementById("credits-play");
  const playIcon = document.getElementById("credits-play-icon");
  const muteButton = document.getElementById("credits-mute");
  const muteIcon = document.getElementById("credits-mute-icon");
  const progress = document.getElementById("credits-progress");
  const time = document.getElementById("credits-time");
  const status = document.getElementById("credits-player-status");

  const required = [
    card,
    video,
    controls,
    playButton,
    playIcon,
    muteButton,
    muteIcon,
    progress,
    time,
    status
  ];

  // In assenza di un elemento essenziale rimangono disponibili i controlli
  // nativi dichiarati nell'HTML.
  if (required.some(element => !element)) return;

  function formatTime(seconds) {
    const safeSeconds = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
    const minutes = Math.floor(safeSeconds / 60);
    const remainder = Math.floor(safeSeconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function setStatus(message = "", isError = false) {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  }

  function updateProgress() {
    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
    const current = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const hasDuration = duration > 0;

    progress.disabled = !hasDuration;
    progress.value = hasDuration ? String((current / duration) * 100) : "0";
    progress.setAttribute(
      "aria-valuetext",
      `${formatTime(current)} di ${formatTime(duration)}`
    );
    time.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  }

  function updatePlaybackUi() {
    const isPlaying = !video.paused && !video.ended;
    card.classList.toggle("is-playing", isPlaying);
    playButton.setAttribute("aria-pressed", String(isPlaying));
    playButton.setAttribute(
      "aria-label",
      isPlaying ? "Metti in pausa il video crediti" : "Riproduci video crediti"
    );
    playIcon.textContent = isPlaying ? "❚❚" : "▶";
  }

  function updateMuteUi() {
    const isMuted = video.muted || video.volume === 0;
    card.classList.toggle("is-muted", isMuted);
    muteButton.setAttribute("aria-pressed", String(isMuted));
    muteButton.setAttribute("aria-label", isMuted ? "Riattiva audio" : "Disattiva audio");
    muteIcon.textContent = isMuted ? "🔇" : "🔊";
  }

  function useNativeFallback(message) {
    video.controls = true;
    controls.hidden = true;
    card.classList.remove("is-playing");
    setStatus(message, true);
  }

  async function togglePlayback() {
    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }

    if (video.ended) video.currentTime = 0;

    try {
      await video.play();
      setStatus();
    } catch {
      useNativeFallback("La riproduzione personalizzata non è disponibile: usa i controlli del video.");
    }
  }

  // Il player personalizzato sostituisce i controlli nativi solo dopo che
  // tutti gli elementi sono stati collegati correttamente.
  video.controls = false;
  controls.hidden = false;
  updateProgress();
  updatePlaybackUi();
  updateMuteUi();

  playButton.addEventListener("click", togglePlayback);

  muteButton.addEventListener("click", () => {
    const shouldUnmute = video.muted || video.volume === 0;
    if (shouldUnmute && video.volume === 0) video.volume = 1;
    video.muted = !shouldUnmute;
    updateMuteUi();
  });

  progress.addEventListener("input", () => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    video.currentTime = (Number(progress.value) / 100) * video.duration;
    updateProgress();
  });

  video.addEventListener("loadedmetadata", updateProgress);
  video.addEventListener("durationchange", updateProgress);
  video.addEventListener("timeupdate", updateProgress);
  video.addEventListener("play", updatePlaybackUi);
  video.addEventListener("pause", updatePlaybackUi);
  video.addEventListener("volumechange", updateMuteUi);

  video.addEventListener("ended", () => {
    video.currentTime = 0;
    updateProgress();
    updatePlaybackUi();
  });

  video.addEventListener("error", () => {
    useNativeFallback("Il video dei crediti non può essere caricato.");
  });
})();

