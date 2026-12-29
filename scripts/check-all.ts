/** 一次跑完 package.json 里所有 check:* 自检（并行），有一个失败就以非零退出：bun run check */
import pkg from '@/../package.json';

const names = Object.keys(pkg.scripts).filter((n) => n.startsWith('check:'));
const results = await Promise.all(names.map(async (name) => {
  const p = Bun.spawn(['bun', 'run', name], { stdout: 'pipe', stderr: 'pipe' });
  const [out, err, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  return { name, code, text: `${out}${err}`.trim() };
}));
for (const r of results) {
  console.log(`${r.code === 0 ? 'ok  ' : 'FAIL'} ${r.name}`);
  if (r.code !== 0) console.log(r.text);
}
const failed = results.filter((r) => r.code !== 0).length;
console.log(`${results.length - failed}/${results.length} checks passed`);
if (failed) process.exit(1);
