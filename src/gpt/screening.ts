/** The short film owns its timeline. Leaving the film returns to the same free camera and daylight. */
import { DURATION } from './film';
import { walkingMusic } from './music';

export function screening() {
  const open = document.querySelector<HTMLButtonElement>('#watch')!;
  const panel = document.querySelector<HTMLDialogElement>('#cinema')!;
  const close = document.querySelector<HTMLButtonElement>('#exit-film')!;
  const play = document.querySelector<HTMLButtonElement>('#pause-film')!;
  const sound = document.querySelector<HTMLButtonElement>('#film-audio')!;
  const timeline = document.querySelector<HTMLInputElement>('#timeline')!;
  const score = document.querySelector<HTMLAudioElement>('#score')!;
  const inCinema = walkingMusic();
  let elapsed = 0;
  let started = 0;
  let running = false;
  let resumeOnReturn = false;
  let idleTimer = 0;
  let previousFocus: Element | null = null;
  timeline.max = String(DURATION);

  function wake() {
    clearTimeout(idleTimer);
    panel.classList.remove('quiet');
    if (running) idleTimer = window.setTimeout(() => panel.classList.add('quiet'), 1750);
  }

  function music() {
    if (!running || score.muted) {
      score.pause();
      return;
    }
    score.currentTime = elapsed;
    score.play().catch(error => {
      if (error.name === 'AbortError') return;
      score.muted = true;
      sound.setAttribute('aria-pressed','false');
      console.warn('[gpt-island] 短片音乐播放失败，继续画面', error);
    });
  }

  function setPlaying(value: boolean) {
    running = value;
    started = performance.now() - elapsed * 1000;
    play.setAttribute('aria-label', value ? '暂停短片' : '继续播放');
    play.setAttribute('aria-pressed', String(value));
    music();
    wake();
  }

  function finish() {
    resumeOnReturn = false;
    setPlaying(false);
    panel.close();
    inCinema(false);
    document.documentElement.removeAttribute('data-film');
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }

  open.onclick = () => {
    previousFocus = document.activeElement;
    elapsed = 0;
    timeline.value = '0';
    document.documentElement.dataset.film = 'on';
    panel.showModal();
    inCinema(true);
    setPlaying(true);
  };
  close.onclick = finish;
  panel.oncancel = e => { e.preventDefault(); finish(); };
  panel.onpointermove = wake;
  panel.onpointerdown = wake;
  panel.onclick = e => { if (e.target === panel) setPlaying(!running); };
  panel.onkeydown = e => {
    e.stopPropagation();
    wake();
    if (e.code === 'Space' && e.target === panel) {
      e.preventDefault();
      setPlaying(!running);
    }
  };
  sound.onclick = () => {
    score.muted = !score.muted;
    sound.setAttribute('aria-pressed',String(!score.muted));
    music();
  };
  play.onclick = () => setPlaying(!running);
  timeline.oninput = () => {
    elapsed = Math.min(DURATION - 0.001, timeline.valueAsNumber);
    started = performance.now() - elapsed*1000;
    wake();
  };
  timeline.onchange = music;
  document.addEventListener('visibilitychange', () => {
    if (!panel.open) return;
    if (document.hidden) {
      resumeOnReturn = running;
      setPlaying(false);
    } else if (resumeOnReturn) {
      resumeOnReturn = false;
      setPlaying(true);
    }
  });
  return {
    get active() { return panel.open; },
    sample(now: number) {
      if (!panel.open) return null;
      if (running) elapsed = Math.max(0, (now-started)/1000);
      if (elapsed >= DURATION) {
        finish();
        return null;
      }
      timeline.value = String(elapsed);
      return elapsed;
    },
  };
}
