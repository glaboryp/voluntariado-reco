import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';

const chrome = spawn('/usr/bin/google-chrome-stable', ['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=9222','--user-data-dir=/tmp/reco-video-chrome','about:blank'], { stdio:'ignore' });
try {
  let page;
  for(let i=0;i<60&&!page;i++){try{page=await fetch('http://127.0.0.1:9222/json/new?about:blank',{method:'PUT'}).then(r=>r.json())}catch{} await sleep(250)}
  if(!page) throw Error('Chrome no inició');
  const ws=new WebSocket(page.webSocketDebuggerUrl); await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
  let id=0, pending=new Map(); ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id)}};
  const call=(method,params={})=>new Promise(resolve=>{let n=++id;pending.set(n,resolve);ws.send(JSON.stringify({id:n,method,params}))});
  await call('Emulation.setDeviceMetricsOverride',{width:1080,height:1920,deviceScaleFactor:1,mobile:true});
  const dir=process.cwd()+'/videos/motion-graphics';
  const url='file://'+dir+'/spot.html'; await call('Page.enable'); await call('Page.navigate',{url}); await sleep(900);
  await mkdir(dir+'/render',{recursive:true});
  const fps=24,total=16*fps;
  for(let i=0;i<total;i++){
    await call('Runtime.evaluate',{expression:`drawFrame(${i/fps})`});
    const r=await call('Page.captureScreenshot',{format:'png'}); await writeFile(`${dir}/render/${String(i).padStart(4,'0')}.png`,Buffer.from(r.result.data,'base64'));
  }
  ws.close();
} finally { chrome.kill('SIGTERM'); }
