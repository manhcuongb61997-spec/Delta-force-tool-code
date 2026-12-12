// ==UserScript==
// @name Delta Force Hybrid V3 iOS
// @namespace https://github.com/manhcuongb61997-spec/Delta-force-tool-code
// @version 3.0.0
// @match https://redeem.df.garena.sg/*
// @run-at document-idle
// @inject-into content
// @grant GM.xmlHttpRequest
// @grant GM.getValue
// @grant GM.setValue
// @connect manhcuongb61997-spec.github.io
// @noframes
// ==/UserScript==
// DOM selectors adapted from kenthudoan/delta-force-automatic-reward-exchange (MIT); see licenses.
(()=>{if(document.getElementById('df-hybrid'))return;
const host=document.createElement('div');host.id='df-hybrid';host.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483647;width:min(360px,92vw);max-height:80vh;overflow:auto';document.body.append(host);
const root=host.attachShadow({mode:'open'});root.innerHTML='<style>:host{font:14px system-ui;color:#eee}section{background:#0b1120;padding:14px;border:1px solid #38bdf8;border-radius:12px}textarea{width:100%;box-sizing:border-box;height:110px}button,input,select{margin:4px;padding:7px}pre{white-space:pre-wrap;max-height:150px;overflow:auto}h3{color:#4ade80}</style><section><h3>DELTA FORCE HYBRID V3 iOS</h3><input id="profile" placeholder="Tên hồ sơ tài khoản"><textarea id="codes" placeholder="Mỗi dòng một code"></textarea><button id="sync">Tải kho code</button><input type="file" id="file" accept=".txt,.json"><label>Nghỉ (giây)<input id="delay" type="number" min="5" max="60" value="10"></label><button id="start">Bắt đầu</button><button id="stop">Dừng</button><button id="export">Xuất lịch sử JSON</button><pre id="log"></pre></section>';
const storage={get:async k=>({[k]:await GM.getValue(k,[])}),set:async o=>{for(const [k,v] of Object.entries(o))await GM.setValue(k,v)}};
const q=s=>root.querySelector(s), page=s=>document.querySelector(s), wait=ms=>new Promise(r=>setTimeout(r,ms)), parse=s=>[...new Set(s.split(/[\s,;|]+/).filter(x=>/^[A-Za-z0-9_-]{5,64}$/.test(x)))];let running=false,stop=false;
const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
const blocked=()=>[...document.querySelectorAll('iframe[src*="captcha"],[class*="captcha"],[id*="captcha"]')].some(visible);
const msg=()=>{const d=page('#diaTips'),t=page('#superTips');return visible(d)?(d.querySelector('p')?.textContent||d.textContent).trim():t?.classList.contains('show')&&!t.classList.contains('hide')?t.textContent.trim():''};
const log=s=>{q('#log').textContent+=s+'\n';q('#log').scrollTop=q('#log').scrollHeight};
const key=()=> 'df.history.'+q('#profile').value.trim();
q('#sync').onclick=async()=>{try{const r=await GM.xmlHttpRequest({method:'GET',url:'https://manhcuongb61997-spec.github.io/Delta-force-tool-code/codes.json?t='+Date.now(),timeout:20000});if(r.status!==200)throw Error(r.status);const j=JSON.parse(r.responseText);q('#codes').value=parse(q('#codes').value+'\n'+j.codes.map(x=>x.code).join('\n')).join('\n')}catch(e){log('Không tải được kho: '+e.message)}};
q('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;let s=await f.text();if(f.name.endsWith('.json')){try{const j=JSON.parse(s);s=(Array.isArray(j)?j:j.codes).map(x=>typeof x==='string'?x:x.code).join('\n')}catch{log('JSON không hợp lệ');return}}q('#codes').value=parse(q('#codes').value+'\n'+s).join('\n')};
q('#stop').onclick=()=>{stop=true;log('Yêu cầu dừng sau mã hiện tại')};
q('#export').onclick=async()=>{const k=key(),h=(await storage.get(k))[k]||[];const u=URL.createObjectURL(new Blob([JSON.stringify(h,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='history.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
q('#start').onclick=async()=>{if(running)return;if(!q('#profile').value.trim()){log('Nhập tên hồ sơ trước');return}running=true;stop=false;const k=key();try{const h=(await storage.get(k))[k]||[];for(const code of parse(q('#codes').value)){if(stop||document.hidden)break;if(h.some(x=>x.code===code&&['success','used','invalid'].includes(x.status)))continue;
const input=page('.main-box .exc-input'),button=page('.main-box .btn-exchange');if(button?.disabled||blocked()||!page('.main-box .state-after')?.classList.contains('show')||!visible(input)||!visible(button)||msg()){log('Dừng: kiểm tra đăng nhập, CAPTCHA hoặc thông báo đang mở');break}
input.value=code;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));if(input.value!==code)break;
button.click();let m='';for(let i=0;i<120;i++){await wait(250);if(blocked())break;m=msg();if(m)break}
const status=/captcha|xác minh|verify|too many|quá nhiều|rate limit|giới hạn|thử lại sau/i.test(m)?'unknown':/đã (sử dụng|đổi|nhận)|already (used|redeemed)/i.test(m)?'used':/không thành công|thất bại|failed/i.test(m)?'unknown':/thành công|successfully redeemed/i.test(m)?'success':/hết hạn|expired|invalid|không hợp lệ/i.test(m)?'invalid':'unknown';h.push({code,status,message:m,at:new Date().toISOString()});await storage.set({[k]:h});log(code+' — '+status+' '+m);
if(status==='unknown'||blocked()||stop||document.hidden)break;const close=page('#diaTips .btn-close');if(visible(close))close.click();await wait(Math.max(5,Math.min(60,Number(q('#delay').value)||5))*1000);
}}catch(e){log('Lỗi: '+e.message)}finally{running=false;log('Đã dừng / hoàn tất')}};})();