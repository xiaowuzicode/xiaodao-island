/** The walk and the 40-second screening have separate clocks but never play together. */
const WALK_VOLUME = 0.55;
const TITLE = '《铃儿响叮当》雪橇进行曲';
type Track = Pick<HTMLAudioElement,'play'|'pause'|'error'|'load'>;

export function musicPlayback(song: Track, mark: (active: boolean, failed: boolean) => void) {
  let requested = false, screening = false, hidden = false, revision = 0;

  function refresh() {
    const version = ++revision;
    mark(requested, false);
    if (!requested || screening || hidden) {
      song.pause();
      return;
    }
    if (song.error) song.load();
    song.play().catch(error => {
      // A later click, film or hidden tab can cancel a pending play() intentionally.
      if (version !== revision) return;
      console.warn('[gpt-island] 圣诞进行曲暂时无法播放', error);
      requested = false;
      mark(false, true);
    });
  }
  return {
    toggle() { requested = !requested; refresh(); },
    hidden(value: boolean) { hidden = value; refresh(); },
    screening(value: boolean) { screening = value; refresh(); },
  };
}

export function walkingMusic() {
  const song = document.querySelector<HTMLAudioElement>('#march')!;
  const button = document.querySelector<HTMLButtonElement>('#sound')!;
  song.volume = WALK_VOLUME;
  const music = musicPlayback(song, (active, failed) => {
    button.setAttribute('aria-pressed', String(active));
    button.title = (failed ? '重试播放' : active ? '暂停' : '播放') + TITLE;
  });
  button.onclick = music.toggle;
  const update = () => music.hidden(document.hidden);
  update();
  document.addEventListener('visibilitychange', update);
  return music.screening;
}
