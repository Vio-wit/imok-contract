#!/usr/bin/env node
/**
 * 小程序模拟器调试器（不靠窗口截图，绕开"模拟器被挤到屏幕外"）
 *
 * 微信开发者工具是 NW.js 应用，带 --remote-debugging-port 启动后，
 * 小程序页面本身就是一个 CDP target（__pageframe__），可以直接读 DOM、
 * 派发点击、抓图、读 console。
 *
 * 用法：
 *   & "K:\weixinxiaochengxu\微信web开发者工具\微信开发者工具.exe" `
 *     --remote-debugging-port=9222 K:\work\imok-contract\packages\mini\dist\build\mp-weixin
 *   node tools/mp_debug.mjs list
 *   node tools/mp_debug.mjs shot  out.png
 *   node tools/mp_debug.mjs tap   "刷新预览"
 *   node tools/mp_debug.mjs eval  "document.body.innerText.slice(0,200)"
 *   node tools/mp_debug.mjs flow     // 釜山模板全流程
 */
import fs from 'node:fs';

const CDP = process.env.CDP || 'http://127.0.0.1:9222';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const targets = async () => (await fetch(CDP + '/json/list')).json();

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const pending = new Map();
    const events = [];
    let id = 0;
    ws.onopen = () => resolve({
      events,
      send(method, params = {}) {
        return new Promise((res, rej) => {
          const mid = ++id;
          pending.set(mid, { res, rej });
          ws.send(JSON.stringify({ id: mid, method, params }));
          setTimeout(() => {
            if (pending.has(mid)) { pending.delete(mid); rej(new Error('timeout ' + method)); }
          }, 40000);
        });
      },
      close() { try { ws.close(); } catch (e) { /* ignore */ } },
    });
    ws.onerror = () => reject(new Error('ws 连接失败: ' + url));
    ws.onmessage = (m) => {
      const o = JSON.parse(m.data);
      if (o.id && pending.has(o.id)) {
        const { res, rej } = pending.get(o.id);
        pending.delete(o.id);
        if (o.error) rej(new Error(o.error.message)); else res(o.result);
      } else if (o.method) events.push(o);
    };
  });
}

async function openPage() {
  const ts = await targets();
  const frame = ts.find((t) => (t.url || '').includes('__pageframe__'));
  if (!frame) throw new Error('没找到小程序页面 target，确认项目已打开');
  const c = await connect(frame.webSocketDebuggerUrl);
  await c.send('Runtime.enable');
  await c.send('Log.enable');
  await sleep(300);
  c.eval = async (expr) =>
    (await c.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
  // 先滚动进视口，等布局稳定再取坐标，否则点击会落偏
  c.tap = async (label) => {
    const q = JSON.stringify(label);
    await c.eval('(()=>{const h=[...document.querySelectorAll("*")].filter(e=>(e.textContent||"").trim()===' + q + '&&e.children.length===0);if(h.length)h[h.length-1].scrollIntoView({block:"center"});return h.length})()');
    await sleep(800);
    const box = await c.eval('(()=>{const h=[...document.querySelectorAll("*")].filter(e=>(e.textContent||"").trim()===' + q + '&&e.children.length===0);if(!h.length)return "null";const r=h[h.length-1].getBoundingClientRect();return JSON.stringify({x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2)})})()');
    if (box === 'null') return false;
    const p = JSON.parse(box);
    await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    await sleep(100);
    await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', buttons: 1, clickCount: 1 });
    await sleep(110);
    await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', buttons: 0, clickCount: 1 });
    return true;
  };
  c.shot = async (file) => {
    const s = await c.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(file, Buffer.from(s.data, 'base64'));
  };
  c.state = () =>
    c.eval("(()=>{const t=document.body.innerText;const k=['正在生成','已生成','尚未预览','页 · 与原件同版式','失败'];return k.filter(w=>t.includes(w)).join('|')||'none'})()");
  return c;
}

const [cmd, arg1] = process.argv.slice(2);

if (cmd === 'list') {
  (await targets()).forEach((t) => console.log(t.type + ' | ' + (t.url || '').slice(0, 100)));
} else if (cmd === 'shot') {
  const c = await openPage();
  await c.shot(arg1 || 'mp.png');
  console.log('saved ' + (arg1 || 'mp.png'));
  c.close();
} else if (cmd === 'tap') {
  const c = await openPage();
  console.log((await c.tap(arg1)) ? 'tapped ' + arg1 : '未找到 ' + arg1);
  c.close();
} else if (cmd === 'eval') {
  const c = await openPage();
  console.log(JSON.stringify(await c.eval(arg1), null, 1));
  c.close();
} else if (cmd === 'flow') {
  const c = await openPage();
  await c.tap('釜山体验团'); await sleep(1000);
  console.log('tab: ' + (await c.state()));
  await c.tap('填示例'); await sleep(1000);
  console.log('inputs ' + JSON.stringify(await c.eval("[...document.querySelectorAll('input')].map(i=>i.value).slice(0,4)")));
  await c.tap('刷新预览');
  for (let i = 1; i <= 15; i++) {
    await sleep(6000);
    const s = await c.state();
    console.log('preview t+' + i * 6 + 's ' + s);
    if (s.includes('页 · 与原件同版式') || s.includes('失败')) break;
  }
  await c.shot('mp-preview.png');
  await c.tap('下载 PDF');
  for (let i = 1; i <= 15; i++) {
    await sleep(6000);
    const s = await c.state();
    console.log('download t+' + i * 6 + 's ' + s);
    if (s.includes('已生成') || s.includes('失败')) break;
  }
  await c.shot('mp-downloaded.png');
  const bad = c.events.filter((e) => e.method === 'Log.entryAdded').map((e) => e.params.entry)
    .filter((w) => /warning|error/i.test(w.level));
  console.log('告警 ' + bad.length + ' 条');
  bad.slice(0, 8).forEach((w) => console.log('  [' + w.level + '] ' + w.text.slice(0, 160)));
  c.close();
} else {
  console.log('用法: node tools/mp_debug.mjs list|shot|tap|eval|flow');
}