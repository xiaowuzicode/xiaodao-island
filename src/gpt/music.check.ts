/** bun src/gpt/music.check.ts — playback cannot leak into the film or a hidden tab. */
import { musicPlayback } from './music';

let playing = false, pressed = false, starts = 0;
const track = {
  error: null,
  play() { playing = true; starts++; return Promise.resolve(); },
  pause() { playing = false; },
  load() { throw new Error('健康的音轨不应重新加载'); },
};
const music = musicPlayback(track, active => { pressed = active; });

function expect(active: boolean, requested: boolean, label: string) {
  if (playing !== active || pressed !== requested) throw new Error('[gpt-island] 音乐状态错误 ' + label);
}

expect(false,false,'首次进岛');
music.toggle();
expect(true,true,'开启音乐');
music.screening(true);
expect(false,true,'短片暂停漫游音乐');
music.hidden(true);
music.hidden(false);
expect(false,true,'切回短片不能叠音');
music.screening(false);
expect(true,true,'结束短片恢复音乐');
music.hidden(true);
music.screening(true);
music.screening(false);
expect(false,true,'后台不播放');
music.hidden(false);
music.toggle();
music.screening(true);
music.screening(false);
expect(false,false,'主动静音后不恢复');
if (starts !== 3) throw new Error('[gpt-island] 意外重新启动音轨 ' + starts);
console.log('[gpt-island] 音乐开关、页面可见性和短片互斥检查通过');
