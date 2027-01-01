/* Cat Café Defender v2 — 7-language, record-saving, portal-adapter ready (zero external deps; pure 2D canvas) */
(function(){
'use strict';

// ---------------------------------------------------------------------------
// i18n bridge (dictionary lives in i18n.js)
// ---------------------------------------------------------------------------
const I18N = window.CCD_I18N || { lang:'en', t:(k)=>k, labelOf:()=>'EN', nameOf:()=>'', LANGS:[], codes:['en'], has:()=>false, setLang(){ } };
const tr = (k, v) => I18N.t(k, v);

// ---------------------------------------------------------------------------
// Math & small helpers
// ---------------------------------------------------------------------------
const TAU = Math.PI * 2;
const clamp = (v,a,b)=> v<a?a:v>b?b:v;
const lerp = (a,b,t)=> a+(b-a)*t;
const rand = (a,b)=> b===undefined ? Math.random()*(a===undefined?1:a) : a+Math.random()*(b-a);
const randi = (a,b)=> Math.floor(a+Math.random()*(b-a+1));
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const easeOutCubic = t => 1-Math.pow(1-t,3);
const easeOutBack = t => { const c1=1.70158, c3=c1+1; return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2); };
const easeOutQuad = t => 1-(1-t)*(1-t);
const hash = n => { const s = Math.sin(n*127.1+311.7)*43758.5453; return s-Math.floor(s); };

function rrPath(c,x,y,w,h,r){
  r = Math.min(r, Math.abs(w)/2, Math.abs(h)/2);
  c.beginPath();
  c.moveTo(x+r,y);
  c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r);
  c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r);
  c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y);
  c.closePath();
}
function heartPath(c, x, y, s){
  c.beginPath();
  c.moveTo(x, y + s*0.9);
  c.bezierCurveTo(x - s*1.35, y - s*0.05, x - s*0.75, y - s*1.05, x, y - s*0.35);
  c.bezierCurveTo(x + s*0.75, y - s*1.05, x + s*1.35, y - s*0.05, x, y + s*0.9);
  c.closePath();
}
function starPath(c, x, y, r, points, rot){
  c.beginPath();
  const n = points*2;
  for(let i=0;i<n;i++){
    const rad = (i%2===0)? r : r*0.42;
    const a = (rot||0) + i*Math.PI/points - Math.PI/2;
    const px = x + Math.cos(a)*rad, py = y + Math.sin(a)*rad;
    if(i===0) c.moveTo(px,py); else c.lineTo(px,py);
  }
  c.closePath();
}
function fillStar(c,x,y,r,points,color,rot){ starPath(c,x,y,r,points,rot); c.fillStyle=color; c.fill(); }

const FONT = '"Jua","Baloo 2","Fredoka","Nunito","Arial Rounded MT Bold","Trebuchet MS","Segoe UI","Liberation Sans","Noto Sans CJK KR","Noto Sans CJK JP","Noto Sans CJK SC","WenQuanYi Zen Hei","IPAGothic","FreeSans",Arial,sans-serif';
const OUT = '#55301A';
const INK = '#3A2415';

// ---------------------------------------------------------------------------
// DOM refs
// ---------------------------------------------------------------------------
const $ = id => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d');
const fxCv = $('fx');
const fxCtx = fxCv.getContext('2d');
const probe = $('safeProbe');
const el = {
  hud: $('hud'), brand: $('brand'), waveNum: $('waveNum'), coinNum: $('coinNum'),
  chipCoins: $('chipCoins'), chipHp: $('chipHp'), hearts: $('hearts'),
  controls: $('controls'), btnSummon: $('btnSummon'), summonCost: $('summonCost'),
  freeBadge: $('freeBadge'), btnBoost: $('btnBoost'), boostSub: $('boostSub'), btnSpeed: $('btnSpeed'),
  btnSound: $('btnSound'), credit: $('credit'),
  btnPause: $('btnPause'), btnLang: $('btnLang'), langCur: $('langCur'), langPop: $('langPop'),
  pauseOverlay: $('pauseOverlay'), btnResume: $('btnResume'), btnHome: $('btnHome'),
  titleOverlay: $('titleOverlay'), btnPlay: $('btnPlay'), titleBest: $('titleBest'),
  tbWave: $('tbWave'), tbCoins: $('tbCoins'), tbTier: $('tbTier'), titleDaily: $('titleDaily'), tbDaily: $('tbDaily'),
  cardsOverlay: $('cardsOverlay'), cardsWave: $('cardsWave'), cardsRow: $('cardsRow'), btnReroll: $('btnReroll'),
  adOverlay: $('adOverlay'), adSub: $('adSub'), adFill: $('adFill'),
  overOverlay: $('overOverlay'), overWave: $('overWave'), overCoins: $('overCoins'), overMerges: $('overMerges'),
  overRecord: $('overRecord'), overBest: $('overBest'),
  btnRevive: $('btnRevive'), btnAgain: $('btnAgain'), overHint: $('overHint')
};

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------
const L = {
  W:0,H:0,dpr:1,compact:false,wide:true,
  topInset:0,botInset:0,topH:0,footH:0,
  battle:{x:0,y:0,w:0,h:0},
  board:{x:0,y:0,w:0,h:0},
  tray:{x:0,y:0,w:0,h:0,cw:0,ch:0,g:10,framePad:12},
  hint:{x:0,y:0,w:0,h:0,show:false},
  ctrl:{x:0,y:0,w:0,h:0,dir:'col'},
  stand:{x:0,y:0,w:0},
  track:{x0:0,x1:0,y:0},
  unit:70,
  ver:0
};

function readInsets(){
  const cs = getComputedStyle(probe);
  L.topInset = parseFloat(cs.paddingTop)||0;
  L.botInset = parseFloat(cs.paddingBottom)||0;
}

function computeLayout(){
  readInsets();
  const W = canvas.clientWidth || window.innerWidth;
  const H = canvas.clientHeight || window.innerHeight;
  L.W = W; L.H = H;
  const compact = W < 720;
  const wide = W >= 900 && (W / H) > 1.05;
  L.compact = compact; L.wide = wide;
  const baseTop = compact ? 46 : 58;
  L.topH = baseTop + L.topInset;
  L.footH = 22 + L.botInset;
  const remain = Math.max(140, H - L.topH - L.footH);

  if (wide){
    const battleH = Math.round(clamp(remain*0.40, 220, 318));
    const boardY = L.topH + battleH, boardH = remain - battleH;
    L.battle = {x:0, y:L.topH, w:W, h:battleH};
    L.board = {x:0, y:boardY, w:W, h:boardH};
    const pad = clamp(W*0.015, 12, 20);
    const hintW = clamp(W*0.19, 205, 262);
    const ctrlW = clamp(W*0.215, 268, 315);
    const gap = clamp(W*0.013, 10, 18);
    L.hint = {x:pad, y:boardY+pad, w:hintW, h:boardH-pad*2, show:true};
    L.ctrl = {x:W-pad-ctrlW, y:boardY+pad, w:ctrlW, h:boardH-pad*2, dir:'col'};
    const areaX = pad + hintW + gap;
    const areaW = W - pad*2 - hintW - ctrlW - gap*2;
    const availH = boardH - pad*2;
    const g = 10, fpad = 12;
    let ch = (availH - 2*g)/3;
    let cw = ch*0.96;
    let gridW = cw*4 + 3*g;
    if (gridW + fpad*2 > areaW){ cw = (areaW - fpad*2 - 3*g)/4; ch = cw/0.96; gridW = cw*4+3*g; }
    const gridH = ch*3 + 2*g;
    L.tray = {x: areaX + (areaW-gridW)/2, y: boardY+pad + Math.max(0,(availH-gridH)/2), w:gridW, h:gridH, cw, ch, g, framePad:fpad};
  } else {
    const battleH = Math.round(clamp(remain*(compact?0.375:0.38), 165, 305));
    const boardY = L.topH + battleH, boardH = remain - battleH;
    L.battle = {x:0, y:L.topH, w:W, h:battleH};
    L.board = {x:0, y:boardY, w:W, h:boardH};
    L.hint = {x:0,y:0,w:0,h:0,show:false};
    const pad = compact ? 8 : 14;
    const ctrlH = compact ? 68 : 76;
    const ctrlGap = compact ? 8 : 10;
    L.ctrl = {x:pad, y:boardY+boardH-pad-ctrlH, w:W-pad*2, h:ctrlH, dir:'row'};
    const g = compact ? 8 : 10, fpad = compact ? 8 : 12;
    const areaTop = boardY + pad;
    const areaH = boardH - pad*2 - ctrlH - ctrlGap;
    const areaW = W - pad*2 - fpad*2;
    const cellAR = compact ? 0.90 : 0.95;
    let cw = (areaW - 3*g)/4;
    let ch = cw/cellAR;
    let gridH = ch*3 + 2*g;
    if (gridH > areaH - fpad*2){ ch = (areaH - fpad*2 - 2*g)/3; cw = ch*cellAR; gridH = ch*3+2*g; }
    const gridW = cw*4 + 3*g;
    L.tray = {x: (W-gridW)/2, y: areaTop + fpad + Math.max(0,(areaH - fpad*2 - gridH)/2), w:gridW, h:gridH, cw, ch, g, framePad:fpad};
  }

  const b = L.battle;
  const standW = clamp(b.h*0.30, 46, 78);
  L.stand = {w:standW, x: b.x + 8 + standW*0.55, y: b.y + b.h*0.855};
  L.track = {x0: L.stand.x + standW*0.55 + 8, x1: b.x + b.w + 46, y: b.y + b.h*0.855};
  L.unit = clamp(Math.min(b.h*0.50, b.w*0.185), 56, 120);
  L.ver++;

  applyDomLayout();
}

function applyDomLayout(){
  el.hud.style.height = L.topH + 'px';
  el.hud.style.paddingTop = L.topInset + 'px';
  const c = L.ctrl;
  el.controls.style.left = c.x + 'px';
  el.controls.style.top = c.y + 'px';
  el.controls.style.width = c.w + 'px';
  el.controls.style.height = c.h + 'px';
  el.controls.classList.toggle('col', c.dir === 'col');
  el.controls.classList.toggle('row', c.dir === 'row');
}

let dpr = 1;
function resize(){
  dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = canvas.clientWidth || window.innerWidth;
  const H = canvas.clientHeight || window.innerHeight;
  canvas.width = Math.max(1, Math.round(W*dpr));
  canvas.height = Math.max(1, Math.round(H*dpr));
  if (fxCv){ fxCv.width = canvas.width; fxCv.height = canvas.height; }
  computeLayout();
  buildSceneCache();
  buildTrayCache();
  buildTitleCache();
}

// ---------------------------------------------------------------------------
// Caches (baked backgrounds)
// ---------------------------------------------------------------------------
let sceneCache = null, trayCache = null, titleCache = null;
let sceneKey = '', titleKey = '';

function cloud(g,x,y,r){
  g.beginPath();
  g.arc(x-r*0.85, y, r*0.55, 0, TAU);
  g.arc(x-r*0.2, y-r*0.35, r*0.72, 0, TAU);
  g.arc(x+r*0.5, y-r*0.12, r*0.6, 0, TAU);
  g.arc(x+r*1.05, y+r*0.12, r*0.45, 0, TAU);
  g.fill();
}

function drawCafeScene(g, w, h){
  // ---- wall ----
  let gr = g.createLinearGradient(0,0,0,h);
  gr.addColorStop(0,'#FCEED4'); gr.addColorStop(0.55,'#F7DFB6'); gr.addColorStop(1,'#EFD09E');
  g.fillStyle = gr; g.fillRect(0,0,w,h);
  // soft plaster blobs
  g.save(); g.globalAlpha=0.05; g.fillStyle='#8a5a2a';
  for(let i=0;i<24;i++){
    const x=hash(i*3.1)*w, y=hash(i*7.7)*h*0.62, r=12+hash(i*1.3)*34;
    g.beginPath(); g.ellipse(x,y,r,r*0.6,0,0,TAU); g.fill();
  }
  g.restore();

  // ---- window ----
  const wx = w*0.60, wy = h*0.07, ww = Math.min(w*0.31, h*0.70), wh = h*0.50;
  g.save();
  g.fillStyle='#8B5A30'; rrPath(g, wx-11, wy-8, ww+22, wh+18, 20); g.fill();
  g.fillStyle='#B57B44'; rrPath(g, wx-6, wy-3, ww+12, wh+11, 14); g.fill();
  g.save();
  rrPath(g, wx, wy+4, ww, wh-7, 10); g.clip();
  let sg = g.createLinearGradient(0,wy,0,wy+wh);
  sg.addColorStop(0,'#B7E0F0'); sg.addColorStop(0.55,'#FFEFC9'); sg.addColorStop(1,'#FFD597');
  g.fillStyle=sg; g.fillRect(wx,wy,ww,wh);
  // sun glow
  let sun = g.createRadialGradient(wx+ww*0.68, wy+wh*0.36, 4, wx+ww*0.68, wy+wh*0.36, ww*0.46);
  sun.addColorStop(0,'rgba(255,250,222,.95)'); sun.addColorStop(0.35,'rgba(255,238,178,.6)'); sun.addColorStop(1,'rgba(255,238,178,0)');
  g.fillStyle=sun; g.fillRect(wx,wy,ww,wh);
  // clouds
  g.fillStyle='rgba(255,255,255,.82)';
  cloud(g, wx+ww*0.24, wy+wh*0.20, ww*0.16);
  cloud(g, wx+ww*0.66, wy+wh*0.52, ww*0.13);
  cloud(g, wx+ww*0.14, wy+wh*0.64, ww*0.10);
  // distant rooftops
  g.fillStyle='rgba(190,130,86,.35)';
  for(let i=0;i<5;i++){
    const bx = wx + ww*(0.05 + i*0.19), bw = ww*0.16, bh = wh*(0.08 + hash(i*3.7)*0.10);
    g.fillRect(bx, wy+wh-bh-6, bw, bh+6);
    g.beginPath(); g.moveTo(bx-3, wy+wh-bh-6); g.lineTo(bx+bw/2, wy+wh-bh-16); g.lineTo(bx+bw+3, wy+wh-bh-6); g.closePath(); g.fill();
  }
  // birds
  g.strokeStyle='rgba(90,60,40,.5)'; g.lineWidth=1.6; g.lineCap='round';
  for (const bd of [[0.42,0.24],[0.5,0.32]]){
    const bx=wx+ww*bd[0], by=wy+wh*bd[1];
    g.beginPath(); g.moveTo(bx-5,by); g.quadraticCurveTo(bx-2,by-3.5,bx,by); g.quadraticCurveTo(bx+2,by-3.5,bx+5,by); g.stroke();
  }
  // mullions
  g.fillStyle='#8B5A30';
  g.fillRect(wx+ww/2-4, wy, 8, wh); g.fillRect(wx, wy+wh*0.46-4, ww, 8);
  // glass shine
  g.fillStyle='rgba(255,255,255,.20)';
  g.beginPath(); g.moveTo(wx+ww*0.06, wy+wh); g.lineTo(wx+ww*0.32, wy); g.lineTo(wx+ww*0.48, wy); g.lineTo(wx+ww*0.22, wy+wh); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(wx+ww*0.56, wy+wh); g.lineTo(wx+ww*0.82, wy); g.lineTo(wx+ww*0.88, wy); g.lineTo(wx+ww*0.62, wy+wh); g.closePath(); g.fill();
  g.restore();
  // sill
  g.fillStyle='#8B5A30'; rrPath(g, wx-16, wy+wh, ww+32, 12, 5); g.fill();
  g.fillStyle='rgba(255,235,190,.35)'; rrPath(g, wx-16, wy+wh, ww+32, 4, 2); g.fill();
  g.restore();

  // ---- sun rays ----
  g.save();
  g.globalCompositeOperation='lighter';
  const ray = (x0, x1, alpha)=>{
    const lg = g.createLinearGradient(x0, wy+wh*0.15, x1, h);
    lg.addColorStop(0,'rgba(255,228,158,'+alpha+')');
    lg.addColorStop(1,'rgba(255,228,158,0)');
    g.fillStyle=lg;
    g.beginPath();
    g.moveTo(x0-18, wy+wh*0.08); g.lineTo(x0+ww*0.22, wy+wh*0.08);
    g.lineTo(x1+ww*0.42, h); g.lineTo(x1-ww*0.22, h);
    g.closePath(); g.fill();
  };
  ray(wx+ww*0.10, wx - w*0.38, 0.20);
  ray(wx+ww*0.42, wx - w*0.10, 0.14);
  ray(wx+ww*0.74, wx + w*0.08, 0.09);
  g.restore();

  // ---- wainscot & floor ----
  const floorY = h*0.755, wainsTop = h*0.55;
  let wg = g.createLinearGradient(0, wainsTop, 0, floorY);
  wg.addColorStop(0,'#B47C4B'); wg.addColorStop(1,'#925F37');
  g.fillStyle=wg; g.fillRect(0,wainsTop,w,floorY-wainsTop);
  g.strokeStyle='rgba(70,36,14,.24)'; g.lineWidth=2;
  for(let x=w*0.025; x<w; x+=Math.max(46,w*0.055)){ g.beginPath(); g.moveTo(x,wainsTop+10); g.lineTo(x,floorY-4); g.stroke(); }
  g.fillStyle='#D9A56F'; g.fillRect(0,wainsTop-5,w,6);
  g.fillStyle='rgba(60,30,10,.28)'; g.fillRect(0,wainsTop+1,w,3);
  g.fillStyle='#7A4A24'; g.fillRect(0,floorY-7,w,7);

  let fg = g.createLinearGradient(0,floorY,0,h);
  fg.addColorStop(0,'#DAA56B'); fg.addColorStop(0.55,'#C78E54'); fg.addColorStop(1,'#A96E38');
  g.fillStyle=fg; g.fillRect(0,floorY,w,h-floorY);
  const planks = 4;
  for(let i=1;i<planks;i++){
    const y = floorY + (h-floorY)*(i/planks);
    g.strokeStyle='rgba(90,50,20,.28)'; g.lineWidth=1.5+i*0.5;
    g.beginPath(); g.moveTo(0,y); g.lineTo(w,y); g.stroke();
    g.strokeStyle='rgba(255,228,175,.14)'; g.lineWidth=1;
    g.beginPath(); g.moveTo(0,y+2.5); g.lineTo(w,y+2.5); g.stroke();
  }
  g.strokeStyle='rgba(90,50,20,.22)'; g.lineWidth=2;
  for(let i=0;i<planks;i++){
    const y0 = floorY + (h-floorY)*(i/planks), y1 = floorY + (h-floorY)*((i+1)/planks);
    const off = (i%2)? w*0.10 : w*0.27;
    for(let x=off; x<w; x+=w*0.30){ g.beginPath(); g.moveTo(x,y0+3); g.lineTo(x+(i-1.5)*2.5,y1-2); g.stroke(); }
  }
  let pool = g.createRadialGradient(wx+ww*0.35, floorY+(h-floorY)*0.35, 10, wx+ww*0.35, floorY+(h-floorY)*0.35, w*0.30);
  pool.addColorStop(0,'rgba(255,236,170,.36)'); pool.addColorStop(1,'rgba(255,236,170,0)');
  g.fillStyle=pool; g.fillRect(0,floorY-4,w,h-floorY+4);

  // ---- framed paw picture ----
  const fx = w*0.055, fy = h*0.115;
  const fw = Math.min(h*0.285, w*0.215), fh = fw*0.76;
  g.fillStyle='#D9A441'; rrPath(g, fx-6, fy-6, fw+12, fh+12, 8); g.fill();
  g.strokeStyle='#8A5A1A'; g.lineWidth=2.5; g.stroke();
  g.fillStyle='#FFF4DE'; rrPath(g, fx, fy, fw, fh, 5); g.fill();
  g.fillStyle='#D99A6C';
  const pcx = fx+fw/2, pcy = fy+fh*0.60, pr = fh*0.20;
  g.beginPath(); g.ellipse(pcx, pcy, pr, pr*0.82, 0, 0, TAU); g.fill();
  g.beginPath(); g.arc(pcx-pr*1.15, pcy-pr*0.9, pr*0.44, 0, TAU); g.fill();
  g.beginPath(); g.arc(pcx-pr*0.4, pcy-pr*1.45, pr*0.46, 0, TAU); g.fill();
  g.beginPath(); g.arc(pcx+pr*0.45, pcy-pr*1.45, pr*0.46, 0, TAU); g.fill();
  g.beginPath(); g.arc(pcx+pr*1.15, pcy-pr*0.9, pr*0.44, 0, TAU); g.fill();
  g.fillStyle='#F08A7E'; heartPath(g, pcx + fw*0.30, fy + fh*0.24, fw*0.075); g.fill();

  // ---- wall shelf with treats ----
  const sx = w*0.035, sy = h*0.435, sw = w*0.255;
  const u = Math.min(h*0.105, sw*0.205);
  g.fillStyle='#7B4A24'; rrPath(g, sx, sy, sw, Math.max(6,u*0.095), 4); g.fill();
  g.fillStyle='rgba(255,230,180,.3)'; rrPath(g, sx+2, sy+1, sw-4, Math.max(2,u*0.03), 1.5); g.fill();
  g.fillStyle='#6A3F1E';
  g.beginPath(); g.moveTo(sx+sw*0.10, sy+u*0.09); g.lineTo(sx+sw*0.10+u*0.085, sy+u*0.09); g.lineTo(sx+sw*0.10+u*0.02, sy+u*0.09+u*0.19); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(sx+sw*0.86, sy+u*0.09); g.lineTo(sx+sw*0.86+u*0.085, sy+u*0.09); g.lineTo(sx+sw*0.86+u*0.045, sy+u*0.09+u*0.19); g.closePath(); g.fill();
  // cake under glass dome
  const cx0 = sx + sw*0.205, domeR = u;
  g.fillStyle='#FFF6E2'; rrPath(g, cx0-domeR*1.05, sy-u*0.06, domeR*2.1, u*0.07, 3); g.fill();
  g.fillStyle='#F3B8C2'; rrPath(g, cx0-domeR*0.72, sy-u*0.08-u*0.50, domeR*1.44, u*0.50, 5); g.fill();
  g.fillStyle='#FFF1DA'; g.fillRect(cx0-domeR*0.72, sy-u*0.08-u*0.29, domeR*1.44, u*0.115);
  g.fillStyle='#E2574C'; g.beginPath(); g.arc(cx0, sy-u*0.12-u*0.50, domeR*0.12, 0, TAU); g.fill();
  g.fillStyle='rgba(210,235,245,.28)'; g.beginPath(); g.arc(cx0, sy-u*0.06, domeR, Math.PI, TAU); g.closePath(); g.fill();
  g.strokeStyle='rgba(255,255,255,.55)'; g.lineWidth=2.2; g.beginPath(); g.arc(cx0, sy-u*0.06, domeR, Math.PI*1.15, Math.PI*1.42); g.stroke();
  g.strokeStyle='rgba(120,80,40,.35)'; g.lineWidth=2; g.beginPath(); g.arc(cx0, sy-u*0.06, domeR, Math.PI, TAU); g.stroke();
  g.fillStyle='#D9A441'; g.beginPath(); g.arc(cx0, sy-u*0.06-domeR, Math.max(3,u*0.043), 0, TAU); g.fill();
  // cookie jar
  const jx = sx + sw*0.54, jw = u*0.60, jh = u*1.10;
  g.fillStyle='rgba(190,225,235,.55)'; rrPath(g, jx-jw/2, sy-jh, jw, jh, 6); g.fill();
  g.strokeStyle='rgba(120,80,40,.4)'; g.lineWidth=1.8; g.stroke();
  g.fillStyle='#C98A4B'; rrPath(g, jx-jw/2-2, sy-jh-u*0.06, jw+4, u*0.08, 3); g.fill();
  g.fillStyle='#E8B36B';
  for (const q of [[-0.15,0.86],[0.16,0.72],[0.02,0.56],[0.2,0.9],[-0.12,0.66]]){ g.beginPath(); g.arc(jx+jw*q[0], sy-jh*q[1], jw*0.15, 0, TAU); g.fill(); }
  // potted plant
  const px = sx + sw*0.86;
  g.fillStyle='#C9743E'; g.beginPath(); g.moveTo(px-u*0.36, sy-u*0.66); g.lineTo(px+u*0.36, sy-u*0.66); g.lineTo(px+u*0.25, sy); g.lineTo(px-u*0.25, sy); g.closePath(); g.fill();
  g.fillStyle='#D98A55'; rrPath(g, px-u*0.40, sy-u*0.78, u*0.80, u*0.19, 3); g.fill();
  g.fillStyle='#7DB07C';
  for (const [a,l] of [[-0.9,0.72],[-0.45,0.90],[0,1.0],[0.45,0.90],[0.9,0.72]]){
    g.save(); g.translate(px, sy-u*0.74); g.rotate(a);
    g.beginPath(); g.ellipse(0, -l*u*0.85, u*0.21, l*u*0.95, 0, 0, TAU); g.fill(); g.restore();
  }

  // ---- pendant lamps ----
  for (const lx of [w*0.365, w*0.52]){
    const ly = h*0.20;
    g.strokeStyle='#5B3418'; g.lineWidth=2.5;
    g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, ly-14); g.stroke();
    g.fillStyle='#C97F3A'; g.beginPath(); g.moveTo(lx-17, ly+8); g.lineTo(lx-6, ly-15); g.lineTo(lx+6, ly-15); g.lineTo(lx+17, ly+8); g.closePath(); g.fill();
    g.strokeStyle='#5B3418'; g.lineWidth=2; g.stroke();
    g.fillStyle='#FFD66B'; g.beginPath(); g.ellipse(lx, ly+8, 8, 4.6, 0, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation='lighter';
    const lg = g.createRadialGradient(lx, ly+10, 2, lx, ly+10, h*0.16);
    lg.addColorStop(0,'rgba(255,214,120,.5)'); lg.addColorStop(1,'rgba(255,214,120,0)');
    g.fillStyle=lg; g.beginPath(); g.arc(lx, ly+10, h*0.16, 0, TAU); g.fill();
    g.restore();
  }

  // ---- top beam / moulding ----
  let tg = g.createLinearGradient(0,0,0,h*0.06);
  tg.addColorStop(0,'rgba(90,52,26,.35)'); tg.addColorStop(1,'rgba(90,52,26,0)');
  g.fillStyle=tg; g.fillRect(0,0,w,h*0.06);

  // ---- vignette ----
  let vg = g.createRadialGradient(w/2, h*0.46, Math.min(w,h)*0.32, w/2, h*0.5, Math.max(w,h)*0.80);
  vg.addColorStop(0,'rgba(50,25,8,0)'); vg.addColorStop(1,'rgba(45,22,8,.30)');
  g.fillStyle=vg; g.fillRect(0,0,w,h);
}

function buildSceneCache(){
  const b = L.battle;
  if (b.w < 2 || b.h < 2){ sceneCache = null; return; }
  const key = b.w+'x'+b.h+'@'+dpr;
  if (sceneCache && sceneKey === key) return;
  sceneKey = key;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b.w*dpr)); c.height = Math.max(1, Math.round(b.h*dpr));
  const g = c.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  drawCafeScene(g, b.w, b.h);
  sceneCache = c;
}

function buildTrayCache(){
  const t = L.tray;
  if (t.w < 2) { trayCache = null; return; }
  const fp = t.framePad;
  const w = Math.ceil(t.w + fp*2), h = Math.ceil(t.h + fp*2);
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w*dpr)); c.height = Math.max(1, Math.round(h*dpr));
  const g = c.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  // board
  let bg = g.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#A56E3C'); bg.addColorStop(0.5,'#84532B'); bg.addColorStop(1,'#6A3F1E');
  rrPath(g, 1.5, 1.5, w-3, h-3, 20); g.fillStyle = bg; g.fill();
  g.lineWidth = 3; g.strokeStyle = '#42240E'; g.stroke();
  g.save(); rrPath(g, 4, 4, w-8, h-8, 17); g.clip();
  let hl = g.createLinearGradient(0,0,0,20); hl.addColorStop(0,'rgba(255,230,180,.38)'); hl.addColorStop(1,'rgba(255,230,180,0)');
  g.fillStyle = hl; g.fillRect(0,0,w,20);
  g.strokeStyle='rgba(60,30,10,.15)'; g.lineWidth=1.6;
  for(let i=0;i<11;i++){
    const y = 8 + i*(h-16)/10 + (hash(i*2.3)-0.5)*6;
    g.beginPath(); g.moveTo(6,y); g.bezierCurveTo(w*0.3, y+(hash(i*5.1)-0.5)*12, w*0.6, y+(hash(i*7.9)-0.5)*12, w-6, y); g.stroke();
  }
  g.restore();
  // brass pins
  for (const [px,py] of [[fp*0.5,fp*0.5],[w-fp*0.5,fp*0.5],[fp*0.5,h-fp*0.5],[w-fp*0.5,h-fp*0.5]]){
    let pg = g.createRadialGradient(px-1,py-1,0.5,px,py,4); pg.addColorStop(0,'#FFE9A8'); pg.addColorStop(1,'#A2691F');
    g.fillStyle=pg; g.beginPath(); g.arc(px,py,3,0,TAU); g.fill();
  }
  // cells
  for(let r=0;r<3;r++) for(let c2=0;c2<4;c2++){
    const x = fp + c2*(t.cw+t.g), y = fp + r*(t.ch+t.g);
    const rad = Math.min(t.cw,t.ch)*0.20;
    let cg = g.createLinearGradient(0,y,0,y+t.ch);
    cg.addColorStop(0,'#4F2C13'); cg.addColorStop(0.55,'#6C411F'); cg.addColorStop(1,'#8A5729');
    rrPath(g,x,y,t.cw,t.ch,rad); g.fillStyle=cg; g.fill();
    g.save(); rrPath(g,x,y,t.cw,t.ch,rad); g.clip();
    let sh = g.createLinearGradient(0,y,0,y+t.ch*0.36); sh.addColorStop(0,'rgba(20,8,2,.45)'); sh.addColorStop(1,'rgba(20,8,2,0)');
    g.fillStyle=sh; g.fillRect(x,y,t.cw,t.ch*0.36);
    let ih = g.createLinearGradient(0,y+t.ch*0.70,0,y+t.ch); ih.addColorStop(0,'rgba(255,220,160,0)'); ih.addColorStop(1,'rgba(255,220,160,.16)');
    g.fillStyle=ih; g.fillRect(x,y+t.ch*0.70,t.cw,t.ch*0.30);
    g.restore();
    rrPath(g,x+0.8,y+0.8,t.cw-1.6,t.ch-1.6,rad-1); g.lineWidth=1.6; g.strokeStyle='rgba(255,214,120,.20)'; g.stroke();
  }
  trayCache = {canvas:c, w, h};
}

// ---------------------------------------------------------------------------
// Sound (Web Audio synth — guarded for old WebViews)
// ---------------------------------------------------------------------------
const Sound = {
  ctx:null, master:null, music:null, sfxBus:null, noiseBuf:null,
  enabled:true, silenced:false, bgmStarted:false, nextNoteT:0, step:0, timer:null, lastFire:0,
  init(){
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.ctx = new AC(); } catch(e){ this.ctx = null; return; }
    this.master = this.ctx.createGain(); this.master.gain.value = this.enabled ? 0.9 : 0;
    this.master.connect(this.ctx.destination);
    this.music = this.ctx.createGain(); this.music.gain.value = 0.34;
    const lp = this.ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2300; lp.Q.value=0.4;
    this.music.connect(lp); lp.connect(this.master);
    this.sfxBus = this.ctx.createGain(); this.sfxBus.gain.value = 0.5;
    this.sfxBus.connect(this.master);
    try {
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i=0;i<len;i++) d[i] = Math.random()*2-1;
      this.noiseBuf = buf;
    } catch(e){ this.noiseBuf = null; }
  },
  unlock(){
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended'){ try { this.ctx.resume(); } catch(e){} }
    if (!this.bgmStarted && this.enabled) this.startBgm();
  },
  _applyGain(){
    if (!this.master) return;
    const v = (this.enabled && !this.silenced) ? 0.9 : 0;
    try { this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.03); } catch(e){ this.master.gain.value = v; }
  },
  setEnabled(on){
    this.enabled = !!on;
    this._applyGain();
    if (this.enabled && !this.silenced){ this.unlock(); this._restartBgm(); }
    else if (this.timer){ clearInterval(this.timer); this.timer = null; }
    try { localStorage.setItem('ccd_sound', this.enabled?'1':'0'); } catch(e){}
  },
  setSilenced(flag){
    this.silenced = !!flag;
    this._applyGain();
    if (this.silenced){ if (this.timer){ clearInterval(this.timer); this.timer = null; } }
    else this._restartBgm();
  },
  _restartBgm(){
    if (!this.ctx || this.timer || !this.enabled || this.silenced) return;
    if (this.bgmStarted){ this.nextNoteT = this.ctx.currentTime + 0.08; this.timer = setInterval(()=> this.schedule(), 110); }
  },
  tone(o){
    if (!this.ctx || !this.enabled) return;
    const c = this.ctx, t0 = c.currentTime + (o.delay||0);
    const osc = c.createOscillator(); const g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(20, o.f), t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + (o.dur||0.2));
    const v = o.vol==null ? 0.2 : o.vol;
    const a = o.attack==null ? 0.008 : o.attack;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0+a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur||0.2));
    osc.connect(g); g.connect(o.dest || this.sfxBus);
    osc.start(t0); osc.stop(t0 + (o.dur||0.2) + 0.06);
  },
  noise(o){
    if (!this.ctx || !this.enabled || !this.noiseBuf) return;
    const c = this.ctx, t0 = c.currentTime + (o.delay||0);
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.value = o.freq || 1200; f.Q.value = o.q || 1;
    const g = c.createGain(); const v = o.vol==null ? 0.1 : o.vol;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (o.dur||0.15));
    src.connect(f); f.connect(g); g.connect(o.dest || this.sfxBus);
    src.start(t0); src.stop(t0 + (o.dur||0.15) + 0.06);
  },
  sfx(name, arg){
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    switch(name){
      case 'summon':
        this.tone({f:360,f2:620,dur:0.13,type:'sine',vol:0.24});
        this.tone({f:900,f2:1320,dur:0.07,type:'triangle',vol:0.1,delay:0.05}); break;
      case 'merge': {
        const base = 440 * Math.pow(1.06, clamp(arg||1,1,6)*1.7);
        [1,1.26,1.5,2].forEach((m,i)=> this.tone({f:base*m, dur:0.34, type:'triangle', vol:0.16, delay:i*0.055}));
        this.tone({f:base*4, dur:0.5, type:'sine', vol:0.05, delay:0.12});
        break; }
      case 'fire':
        if (now - this.lastFire < 0.075) return; this.lastFire = now;
        this.tone({f:520+Math.random()*160, f2:300, dur:0.05, type:'triangle', vol:0.05}); break;
      case 'hit': this.tone({f:260, f2:170, dur:0.04, type:'square', vol:0.028}); break;
      case 'crit':
        this.tone({f:880, f2:1500, dur:0.09, type:'square', vol:0.055});
        this.tone({f:1320, dur:0.12, type:'triangle', vol:0.075}); break;
      case 'kill':
        this.noise({dur:0.16, freq:900, q:0.7, vol:0.11});
        this.tone({f:300,f2:520,dur:0.1,type:'triangle',vol:0.075}); break;
      case 'coin':
        this.tone({f:1180, dur:0.09, type:'sine', vol:0.10});
        this.tone({f:1560, dur:0.13, type:'sine', vol:0.085, delay:0.045}); break;
      case 'place': this.tone({f:300, f2:240, dur:0.07, type:'sine', vol:0.13}); break;
      case 'bad': this.tone({f:170, f2:110, dur:0.09, type:'square', vol:0.06}); break;
      case 'hurt':
        this.tone({f:190, f2:80, dur:0.3, type:'sawtooth', vol:0.13});
        this.noise({dur:0.2, freq:300, q:0.6, vol:0.11}); break;
      case 'wave':
        [523,659,784,1047].forEach((f,i)=> this.tone({f, dur:0.36, type:'triangle', vol:0.12, delay:i*0.07})); break;
      case 'boss':
        [110,110,147].forEach((f,i)=>{
          this.tone({f, dur:0.26, type:'sawtooth', vol:0.12, delay:i*0.22, attack:0.02});
          this.tone({f:f*2, dur:0.2, type:'square', vol:0.03, delay:i*0.22});
        }); break;
      case 'card':
        this.noise({dur:0.14, freq:2400, q:0.5, vol:0.07, type:'highpass'});
        [660,880,1320].forEach((f,i)=> this.tone({f, dur:0.24, type:'triangle', vol:0.1, delay:0.05+i*0.05})); break;
      case 'ad':
        this.noise({dur:0.2, freq:1600, q:0.6, vol:0.055});
        [784,988,1175,1568].forEach((f,i)=> this.tone({f, dur:0.18, type:'triangle', vol:0.09, delay:0.08+i*0.05})); break;
      case 'heal':
        this.tone({f:520,dur:0.16,type:'sine',vol:0.13});
        this.tone({f:780,dur:0.22,type:'sine',vol:0.13,delay:0.09}); break;
      case 'revive':
        [392,523,659,784,1047].forEach((f,i)=> this.tone({f, dur:0.4, type:'triangle', vol:0.14, delay:i*0.06}));
        this.noise({dur:0.5, freq:3000, q:0.4, type:'highpass', vol:0.045}); break;
      case 'select': this.tone({f:640, dur:0.06, type:'sine', vol:0.09}); break;
      case 'boom':
        this.noise({dur:0.5, freq:180, q:0.4, vol:0.24, type:'lowpass'});
        this.tone({f:150, f2:50, dur:0.5, type:'sine', vol:0.22}); break;
    }
  },
  startBgm(){
    if (!this.ctx || this.bgmStarted) return;
    this.bgmStarted = true;
    this.nextNoteT = this.ctx.currentTime + 0.15;
    this.step = 0;
    this.timer = setInterval(()=> this.schedule(), 110);
  },
  schedule(){
    if (!this.ctx || !this.enabled) return;
    if (this.nextNoteT < this.ctx.currentTime - 0.3) this.nextNoteT = this.ctx.currentTime + 0.06;
    const stepDur = 60/74/2;
    while (this.nextNoteT < this.ctx.currentTime + 0.36){
      this.playStep(this.step, this.nextNoteT);
      this.step++;
      this.nextNoteT += stepDur;
    }
  },
  playStep(step, t){
    if (!this.ctx || !this.enabled) return;
    const c = this.ctx;
    const chords = [[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]];
    const bar = Math.floor(step/8) % 4;
    const chord = chords[bar];
    const inBar = step % 8;
    const arp = [0,1,2,3,2,1,2,3];
    const mtof = m => 440*Math.pow(2,(m-69)/12);
    const note = chord[arp[inBar]] + 12 + ((inBar===3||inBar===7) ? 12 : 0);
    this.musicNote(mtof(note), t, 0.42, 'triangle', 0.07);
    this.musicNote(mtof(note), t+0.012, 0.3, 'sine', 0.04);
    if (inBar===0 || inBar===4) this.musicNote(mtof(chord[0]-12), t, 0.8, 'sine', 0.13);
    if (inBar%2===1 && this.noiseBuf){
      const src = c.createBufferSource(); src.buffer = this.noiseBuf;
      const f = c.createBiquadFilter(); f.type='highpass'; f.frequency.value=5200;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.018,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+0.09);
      src.connect(f); f.connect(g); g.connect(this.music); src.start(t); src.stop(t+0.12);
    }
    if (Math.random() < 0.22){
      this.noise({dur:0.03, freq:1800+Math.random()*1500, q:0.8, vol:0.01, delay:Math.max(0.005, t-c.currentTime)+Math.random()*0.15, dest:this.music});
    }
  },
  musicNote(f, t, dur, type, vol){
    const c = this.ctx;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.value = f; o.detune.value = (Math.random()-0.5)*6;
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol, t+0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    o.connect(g); g.connect(this.music); o.start(t); o.stop(t+dur+0.06);
  }
};

// ---------------------------------------------------------------------------
// Character art — cats & dogs (unit box: roughly -50..50, centred)
// ---------------------------------------------------------------------------
const CAT = [null,
  {fur:'#F8E4BF', fur2:'#FFF8E8', inner:'#F6B3B0', scale:0.90, shot:'milk',     dmg:5,   cd:0.86, pspeed:640, r:9,  splash:0, splashF:0, slow:0, pierce:0},
  {fur:'#E8AF72', fur2:'#FADCB1', inner:'#F3A9A2', scale:0.93, shot:'heart',    dmg:13,  cd:0.80, pspeed:700, r:10, splash:0, splashF:0, slow:0, pierce:0},
  {fur:'#FFF1D8', fur2:'#FFFFFF', inner:'#F6B3B0', scale:0.96, shot:'croissant',dmg:25,  cd:0.80, pspeed:620, r:13, splash:76, splashF:0.55, slow:0, pierce:0},
  {fur:'#EB9B45', fur2:'#FFE9C6', inner:'#F6C3A8', scale:0.98, shot:'cream',    dmg:44,  cd:0.80, pspeed:640, r:13, splash:64, splashF:0.4, slow:0.35, pierce:0},
  {fur:'#F5C34F', fur2:'#FFEDB5', inner:'#F6B3B0', scale:1.00, shot:'bolt',     dmg:80,  cd:0.72, pspeed:1150, r:15, splash:0, splashF:0, slow:0, pierce:3},
  {fur:'#FFF7E2', fur2:'#FFFFFF', inner:'#F8C6C0', scale:1.00, shot:'bolt',     dmg:165, cd:0.52, pspeed:1250, r:18, splash:86, splashF:0.5, slow:0, pierce:5},
];
const CAT_NAMES = [null,'Cream Kitten','Barista Cat','Chef Cat','Latte Shiba','Royal Gold Cat','Café Guardian'];

function drawSparkle(c, x, y, r, color, alpha){
  c.save(); c.globalAlpha = alpha==null ? 1 : alpha;
  starPath(c, x, y, r, 4, 0); c.fillStyle = color || '#FFE9A8'; c.fill();
  c.restore();
}

function drawCroissant(c, x, y, s, rot){
  c.save(); c.translate(x, y); c.rotate(Math.sin(rot||0)*0.12); c.scale(s, s);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const g1 = c.createLinearGradient(0,-20,0,12);
  g1.addColorStop(0,'#FFD98C'); g1.addColorStop(0.55,'#F2B052'); g1.addColorStop(1,'#D98B2E');
  c.fillStyle = g1; c.strokeStyle = OUT; c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(-30, 11);
  c.bezierCurveTo(-32,-8, -17,-20, 0,-20);
  c.bezierCurveTo(17,-20, 32,-8, 30,11);
  c.bezierCurveTo(24,4, 17,5, 12,10);
  c.bezierCurveTo(8,2, 3,3, 0,8);
  c.bezierCurveTo(-3,3, -8,2, -12,10);
  c.bezierCurveTo(-17,5, -24,4, -30,11);
  c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(150,88,32,.6)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(-10,-13); c.quadraticCurveTo(-14,-3,-12,9); c.stroke();
  c.beginPath(); c.moveTo(0,-16); c.quadraticCurveTo(-2,-4,0,7); c.stroke();
  c.beginPath(); c.moveTo(10,-13); c.quadraticCurveTo(14,-3,12,9); c.stroke();
  c.strokeStyle = 'rgba(255,248,220,.8)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(-15,-11); c.quadraticCurveTo(-8,-16,0,-16.5); c.stroke();
  c.restore();
}

function drawCat(c, tier, t, o){
  o = o || {};
  const S = CAT[tier] || CAT[1];
  const ph = o.phase || 0;
  const fire = o.fire || 0;
  const isDog = (tier === 4);
  const lw = 2.0;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  const cyc = ((t*0.5 + ph*0.37) % 1.9);
  const blink = cyc > 1.8 ? 0.1 : 1;
  const bob = Math.sin(t*2.05 + ph)*1.25;
  c.translate(0, bob - (o.lift||0));
  c.scale(1 + 0.10*fire, 1 - 0.08*fire);

  // ---- aura for high tiers ----
  if (tier >= 6){
    const glow = c.createRadialGradient(0,-8,4, 0,-8,56);
    glow.addColorStop(0,'rgba(255,226,140,.6)'); glow.addColorStop(.55,'rgba(255,208,100,.2)'); glow.addColorStop(1,'rgba(255,208,100,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(0,-8,56,0,TAU); c.fill();
    c.save(); c.translate(0,-36); c.scale(1,0.34);
    c.beginPath(); c.arc(0,0,27,0,TAU); c.strokeStyle='rgba(255,214,100,.95)'; c.lineWidth=4.2; c.shadowColor='#FFD66B'; c.shadowBlur=10; c.stroke();
    c.restore();
  } else if (tier >= 5){
    const glow = c.createRadialGradient(0,-8,4, 0,-8,52);
    glow.addColorStop(0,'rgba(255,224,140,.32)'); glow.addColorStop(1,'rgba(255,224,140,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(0,-8,52,0,TAU); c.fill();
  }

  // ---- orbiting golden foam (Lv.6) — drawn behind the head ----
  if (tier >= 6){
    for (let i=0;i<5;i++){
      const a = t*1.15 + i*TAU/5 + ph;
      const bx = Math.cos(a)*35, by = -8 + Math.sin(a)*12;
      const r = 3.2 + Math.sin(a*3)*0.7;
      c.fillStyle = 'rgba(255,236,170,.92)'; c.strokeStyle = 'rgba(190,120,25,.85)'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(bx,by,r,0,TAU); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(bx-0.9,by-1,r*0.36,0,TAU); c.fill();
    }
  }

  // ---- royal cape ----
  if (tier >= 5){
    c.fillStyle = tier===6 ? '#2F8F86' : '#C8433A';
    c.strokeStyle = OUT; c.lineWidth = lw;
    c.beginPath();
    c.moveTo(-22,2); c.quadraticCurveTo(-34,18,-31,40); c.quadraticCurveTo(0,48,31,40); c.quadraticCurveTo(34,18,22,2); c.closePath();
    c.fill(); c.stroke();
    c.strokeStyle = '#FFD66B'; c.lineWidth = 3.2;
    c.beginPath(); c.moveTo(-29,35); c.quadraticCurveTo(0,42,29,35); c.stroke();
    // fur collar puffs behind the shoulders
    c.fillStyle = '#FFFDF6'; c.strokeStyle = OUT; c.lineWidth = 1.8;
    for (const s of [-1,1]){ c.beginPath(); c.arc(s*23.5, 9.5, 8.5, 0, TAU); c.fill(); c.stroke(); }
  }

  // ---- tail ----
  const wag = Math.sin(t*2.7 + ph)*0.5;
  c.save();
  const tailDraw = () => {
    c.beginPath(); c.moveTo(12, 30);
    if (isDog){ c.bezierCurveTo(30,34, 44,20, 36+wag*3,4); c.bezierCurveTo(32,-6, 20,-4, 22,8); }
    else { c.bezierCurveTo(32+wag*4, 32, 40+wag*5, 14, 36+wag*4, -2+wag*6); }
  };
  c.strokeStyle = OUT; c.lineWidth = 13; tailDraw(); c.stroke();
  c.strokeStyle = S.fur; c.lineWidth = 8.5; tailDraw(); c.stroke();
  c.restore();

  // ---- body ----
  c.fillStyle = S.fur; c.strokeStyle = OUT; c.lineWidth = lw;
  c.beginPath(); c.ellipse(0, 17, 25, 22.5, 0, 0, TAU); c.fill(); c.stroke();
  c.fillStyle = S.fur2;
  c.beginPath(); c.ellipse(0, 23, 14, 13.5, 0, 0, TAU); c.fill();

  // ---- ears ----
  const tw = Math.sin(t*1.5 + ph*1.7)*0.055;
  for (const s of [-1,1]){
    c.save(); c.translate(s*15.5, -27); c.scale(s,1); c.rotate(tw);
    c.fillStyle = S.fur; c.strokeStyle = OUT; c.lineWidth = lw;
    c.beginPath(); c.moveTo(-8, 7); c.quadraticCurveTo(-11, -13, -1, -15.5); c.quadraticCurveTo(9, -10, 10.5, 5); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = S.inner;
    c.beginPath(); c.moveTo(-3, 3); c.quadraticCurveTo(-4, -7, 0, -9); c.quadraticCurveTo(5, -5.5, 5.5, 2); c.closePath(); c.fill();
    c.restore();
  }

  // ---- head ----
  c.fillStyle = S.fur; c.strokeStyle = OUT; c.lineWidth = lw;
  c.beginPath(); c.ellipse(0, -11, 28.5, 25, 0, 0, TAU); c.fill(); c.stroke();
  c.save(); c.beginPath(); c.ellipse(0,-11,28.5,25,0,0,TAU); c.clip();
  const hg = c.createLinearGradient(0,-38,0,8); hg.addColorStop(0,'rgba(255,255,255,.38)'); hg.addColorStop(.5,'rgba(255,255,255,0)');
  c.fillStyle = hg; c.fillRect(-32,-40,64,52);
  c.restore();

  if (isDog){
    c.fillStyle = S.fur2;
    c.beginPath(); c.ellipse(0, 2, 16, 12, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-17.5, -4, 6.5, 7.2, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(17.5, -4, 6.5, 7.2, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(-10, -21.5, 3.2, 2.3, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(10, -21.5, 3.2, 2.3, 0, 0, TAU); c.fill();
  }

  // ---- eyes ----
  for (const s of [-1,1]){
    const ex = s*11, ey = -11;
    if (blink < 0.5){
      c.strokeStyle = OUT; c.lineWidth = 2.2;
      c.beginPath(); c.arc(ex, ey-0.5, 4.6, 0.18*Math.PI, 0.82*Math.PI); c.stroke();
    } else {
      c.fillStyle = '#3A2415';
      c.beginPath(); c.ellipse(ex, ey, 4.6, 5.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(ex-1.5, ey-2, 1.75, 0, TAU); c.fill();
      c.beginPath(); c.arc(ex+1.6, ey+1.7, 0.85, 0, TAU); c.fill();
    }
  }
  // blush
  c.fillStyle = 'rgba(242,128,128,.40)';
  c.beginPath(); c.ellipse(-19.5, 1.5, 5.4, 3.3, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(19.5, 1.5, 5.4, 3.3, 0, 0, TAU); c.fill();
  // nose & mouth
  c.fillStyle = '#E8888A';
  c.beginPath(); c.moveTo(-2.7,-3.6); c.quadraticCurveTo(0,-5.4,2.7,-3.6); c.quadraticCurveTo(0,-0.6,-2.7,-3.6); c.fill();
  c.strokeStyle = '#6B3D1E'; c.lineWidth = 1.9;
  c.beginPath(); c.moveTo(0,-1.8); c.lineTo(0,0.4); c.stroke();
  c.beginPath(); c.moveTo(0,0.4); c.quadraticCurveTo(-3.2,3.6,-5.2,0.8); c.stroke();
  c.beginPath(); c.moveTo(0,0.4); c.quadraticCurveTo(3.2,3.6,5.2,0.8); c.stroke();
  // whiskers
  c.strokeStyle = 'rgba(80,45,20,.36)'; c.lineWidth = 1.5;
  for (const s of [-1,1]){
    c.beginPath(); c.moveTo(s*24,-1); c.lineTo(s*37,-5); c.moveTo(s*24,3); c.lineTo(s*37,5); c.stroke();
  }
  // paws
  for (const s of [-1,1]){
    c.fillStyle = S.fur2; c.strokeStyle = OUT; c.lineWidth = lw;
    c.beginPath(); c.ellipse(s*11, 36.5, 8.6, 6.2, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(91,52,24,.5)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(s*11-2.5, 40.5); c.lineTo(s*11-2.5, 37.5); c.moveTo(s*11+2.5, 40.5); c.lineTo(s*11+2.5, 37.5); c.stroke();
  }

  // ============ tier props ============
  if (tier === 1){
    c.save(); c.translate(0, -39);
    c.fillStyle = '#FFFDF6'; c.strokeStyle = OUT; c.lineWidth = 1.7;
    const puff = (x,y,r)=>{ c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.stroke(); };
    puff(-6,3,6.4); puff(6,3,6.4); puff(0,-3.5,7.2);
    c.fillStyle = '#FFFDF6'; c.beginPath(); c.arc(-4,2,4.2,0,TAU); c.arc(4,2,4.2,0,TAU); c.arc(0,-2,5.2,0,TAU); c.fill();
    c.fillStyle = '#E2574C'; c.strokeStyle = OUT; c.lineWidth = 1.5;
    c.beginPath(); c.arc(0,-10,3.4,0,TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-1.1,-11.2,1,0,TAU); c.fill();
    c.restore();
  }
  else if (tier === 2){
    // apron
    c.fillStyle = '#7B4A24'; c.strokeStyle = OUT; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-13,7); c.quadraticCurveTo(0,3,13,7); c.lineTo(15.5,35); c.quadraticCurveTo(0,40,-15.5,35); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#A56A31'; rrPath(c,-6.5,20,13,9.5,3); c.fill();
    c.strokeStyle = '#FFE9B8'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-3.6, 24.8); c.lineTo(0,23.2); c.lineTo(3.6,24.8); c.stroke();
    c.strokeStyle = '#5B3418'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(-12.5,7); c.lineTo(-17,2); c.moveTo(12.5,7); c.lineTo(17,2); c.stroke();
    // teal headband
    c.strokeStyle = '#3F8C80'; c.lineWidth = 4.2;
    c.beginPath(); c.moveTo(-19,-21.5); c.quadraticCurveTo(0,-32,19,-21.5); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(-15,-24.5); c.quadraticCurveTo(0,-32.5,15,-24.5); c.stroke();
    // latte cup (right paw)
    c.save(); c.translate(24, 22); c.rotate(0.06);
    c.fillStyle = '#FFFDF6'; c.strokeStyle = OUT; c.lineWidth = 1.8;
    c.beginPath(); c.arc(9.5, 0, 4.6, -1.25, 1.25); c.stroke();
    rrPath(c,-8.5,-6,17,14.5,3.5); c.fill(); c.stroke();
    c.fillStyle = '#C08048'; rrPath(c,-6.5,-4,13,3.2,1.5); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.7;
    const st = Math.sin(t*3+ph)*2;
    c.beginPath(); c.moveTo(-2,-10); c.quadraticCurveTo(3+st,-14,-1.5,-18.5); c.stroke();
    c.beginPath(); c.moveTo(3,-10); c.quadraticCurveTo(6+st*0.6,-13,4,-15.5); c.stroke();
    c.restore();
  }
  else if (tier === 3){
    // chef toque
    c.save(); c.translate(0,-34);
    c.fillStyle = '#FFFFFF'; c.strokeStyle = OUT; c.lineWidth = 1.9;
    const puff = (x,y,r)=>{ c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.stroke(); };
    puff(-11,-3,8.2); puff(11,-3,8.2); puff(0,-8.5,10.2);
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-7,-2,6.5,0,TAU); c.arc(7,-2,6.5,0,TAU); c.arc(0,-5,7.5,0,TAU); c.fill();
    c.fillStyle = '#FFF4DE'; rrPath(c,-13.5,1,27,10.5,3.5); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(91,52,24,.35)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(-9,6.2); c.lineTo(9,6.2); c.stroke();
    c.restore();
    drawCroissant(c, -24.5, 21, 0.56, 0.6 + t*0.5 + ph);
  }
  else if (tier === 4){
    c.save(); c.translate(23.5, 20.5);
    c.fillStyle = '#FFFDF6'; c.strokeStyle = OUT; c.lineWidth = 1.8;
    c.beginPath(); c.arc(10, 1, 5, -1.25, 1.25); c.stroke();
    rrPath(c,-9.5,-7,19,16.5,3.8); c.fill(); c.stroke();
    c.fillStyle = '#B97B45'; c.beginPath(); c.ellipse(0,-2.2,7.6,4.8,0,0,TAU); c.fill();
    c.fillStyle = '#FFF6E2'; heartPath(c, 0, -2.6, 4.2); c.fill();
    c.restore();
  }
  else if (tier >= 5){
    const cs = tier===6 ? 1.16 : 1.0;
    c.save(); c.translate(0, -29); c.scale(cs, cs);
    const cg = c.createLinearGradient(0,-24,0,4); cg.addColorStop(0,'#FFEB9E'); cg.addColorStop(1,'#F0A82C');
    c.fillStyle = cg; c.strokeStyle = OUT; c.lineWidth = 1.9/cs;
    c.beginPath();
    c.moveTo(-17,-2); c.lineTo(-20,-19); c.lineTo(-9,-11); c.lineTo(0,-24); c.lineTo(9,-11); c.lineTo(20,-19); c.lineTo(17,-2); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = '#F2A62E'; rrPath(c,-17,-5,34,8,3); c.fill(); c.stroke();
    const gem = (x,r,col)=>{ c.fillStyle=col; c.beginPath(); c.arc(x,-1,r,0,TAU); c.fill(); };
    gem(0,2.6,'#E2574C'); gem(-10,2,'#63B0A6'); gem(10,2,'#63B0A6');
    if (tier===6){ gem(-5.2,1.5,'#FFE187'); gem(5.2,1.5,'#FFE187'); }
    c.fillStyle = '#FFF'; c.beginPath(); c.arc(0,-22,2.3,0,TAU); c.fill();
    c.restore();
    if (tier === 5){
      c.save(); c.translate(24.5, 15); c.rotate(0.22);
      c.strokeStyle = OUT; c.lineWidth = 5; c.beginPath(); c.moveTo(0,12); c.lineTo(0,-15); c.stroke();
      c.strokeStyle = '#FFD66B'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0,12); c.lineTo(0,-15); c.stroke();
      c.fillStyle = '#FFD66B'; c.strokeStyle = OUT; c.lineWidth = 1.7;
      c.beginPath(); c.ellipse(0,-19.5,4.8,6.2,0,0,TAU); c.fill(); c.stroke();
      c.restore();
      const sp = 0.6 + 0.4*Math.sin(t*3+ph);
      drawSparkle(c, -30, -22 + Math.sin(t*2+ph)*2, 4.5, '#FFF0B0', 0.55+0.45*sp);
      drawSparkle(c, 31, -4 + Math.cos(t*2.3+ph)*2, 3.4, '#FFF0B0', 0.5+0.5*(1-sp));
    } else {
      drawSparkle(c, 0, -22, 4.4, '#FFE187', 0.9);
      c.save(); c.translate(24.5, 15); c.rotate(0.16);
      c.strokeStyle = OUT; c.lineWidth = 5; c.beginPath(); c.moveTo(0,12); c.lineTo(0,-13); c.stroke();
      c.strokeStyle = '#FFE187'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0,12); c.lineTo(0,-13); c.stroke();
      c.fillStyle = '#FFD05A'; c.strokeStyle = OUT; c.lineWidth = 1.7; heartPath(c, 0, -18.5, 5.2); c.fill(); c.stroke();
      c.restore();
    }
  }
  c.restore();
}

// ---------------------------------------------------------------------------
// Enemy art (unit box, ground line ≈ y +41)
// ---------------------------------------------------------------------------
function drawEnemySprite(c, type, t, o){
  o = o || {};
  const ph = o.phase || 0;
  c.save();
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (type === 'sparrow'){
    const hop = Math.abs(Math.sin(t*8.5+ph))*6;
    c.translate(0, -hop + 8);
    // tail
    c.fillStyle='#8E5B32'; c.strokeStyle=OUT; c.lineWidth=2;
    c.beginPath(); c.moveTo(13,-3); c.lineTo(34,-13); c.lineTo(32,-5); c.lineTo(36,1); c.lineTo(13,7); c.closePath(); c.fill(); c.stroke();
    // body
    c.fillStyle='#B27A48'; c.strokeStyle=OUT; c.lineWidth=2.1;
    c.beginPath(); c.ellipse(0,4,21,18.5,0,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#F7E4C2'; c.beginPath(); c.ellipse(-4,10,13.5,10.5,0,0,TAU); c.fill();
    // wing
    const fl = Math.sin(t*17+ph)*0.6;
    c.save(); c.translate(7,-2); c.rotate(fl);
    c.fillStyle='#9A653B'; c.strokeStyle=OUT; c.lineWidth=2;
    c.beginPath(); c.ellipse(1,3,10,14.5,0.3,0,TAU); c.fill(); c.stroke();
    c.restore();
    // head
    c.fillStyle='#B27A48'; c.strokeStyle=OUT; c.lineWidth=2.1;
    c.beginPath(); c.arc(-13,-12,14.5,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#F7E4C2'; c.beginPath(); c.ellipse(-17,-4.5,8,7,0,0,TAU); c.fill();
    // tuft
    c.strokeStyle='#8E5B32'; c.lineWidth=3;
    c.beginPath(); c.moveTo(-17,-25); c.lineTo(-16,-33); c.moveTo(-10,-25); c.lineTo(-7,-31); c.stroke();
    // beak + stolen cookie crumb
    c.fillStyle='#F2A03C'; c.strokeStyle=OUT; c.lineWidth=1.8;
    c.beginPath(); c.moveTo(-25,-14); c.lineTo(-38,-10); c.lineTo(-25,-6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle='#F5C66B'; c.beginPath(); c.arc(-40,-10,4.6,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#8B5A30'; c.beginPath(); c.arc(-41.5,-11.5,0.9,0,TAU); c.fill();
    // eye
    c.fillStyle='#fff'; c.beginPath(); c.arc(-16,-17,5.2,0,TAU); c.fill();
    c.fillStyle='#2A1810'; c.beginPath(); c.arc(-18.2,-17,2.7,0,TAU); c.fill();
    c.fillStyle='#fff'; c.beginPath(); c.arc(-19.2,-18.2,1,0,TAU); c.fill();
    c.strokeStyle='#3A2415'; c.lineWidth=2.6;
    c.beginPath(); c.moveTo(-25,-24); c.lineTo(-12,-20.5); c.stroke();
    // feet
    c.strokeStyle='#E08A2E'; c.lineWidth=2.8;
    c.beginPath(); c.moveTo(-5,22); c.lineTo(-7,30); c.moveTo(6,22); c.lineTo(7,30); c.stroke();
    c.beginPath(); c.moveTo(-11,31); c.lineTo(-3,31); c.moveTo(3,31); c.lineTo(11,31); c.stroke();
  }
  else if (type === 'mouse'){
    const hop = Math.abs(Math.sin(t*7.4+ph))*4.5;
    c.translate(0, -hop + 2);
    // tail
    c.strokeStyle=OUT; c.lineWidth=8; c.beginPath(); c.moveTo(16,26); c.bezierCurveTo(36,30, 42,14, 30,8); c.stroke();
    c.strokeStyle='#F0A6A8'; c.lineWidth=4.4; c.beginPath(); c.moveTo(16,26); c.bezierCurveTo(36,30, 42,14, 30,8); c.stroke();
    // feet
    c.fillStyle='#F1A9A8'; c.strokeStyle=OUT; c.lineWidth=1.8;
    c.beginPath(); c.ellipse(-6,37,7,4.4,0,0,TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(8,37,7,4.4,0,0,TAU); c.fill(); c.stroke();
    // body
    c.fillStyle='#A9B1B8'; c.strokeStyle=OUT; c.lineWidth=2.1;
    c.beginPath(); c.ellipse(0,16,19,18,0,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#DDE2E6'; c.beginPath(); c.ellipse(-1,21,11.5,10.5,0,0,TAU); c.fill();
    // ears
    for (const s of [-1,1]){
      c.fillStyle='#A9B1B8'; c.strokeStyle=OUT; c.lineWidth=2.1;
      c.beginPath(); c.arc(s*13, -19-(s>0?2:0), 11.5, 0, TAU); c.fill(); c.stroke();
      c.fillStyle='#F1A9A8'; c.beginPath(); c.arc(s*13, -19-(s>0?2:0), 6.6, 0, TAU); c.fill();
    }
    // head
    c.fillStyle='#A9B1B8'; c.strokeStyle=OUT; c.lineWidth=2.1;
    c.beginPath(); c.arc(-6,-11,15.5,0,TAU); c.fill(); c.stroke();
    // snout
    c.fillStyle='#E4E8EB'; c.beginPath(); c.ellipse(-18,-6,9,7.5,0,0,TAU); c.fill();
    c.fillStyle='#E87E8A'; c.beginPath(); c.ellipse(-26.5,-7,3.4,2.8,0,0,TAU); c.fill();
    // eye
    c.fillStyle='#fff'; c.beginPath(); c.arc(-12,-14,5,0,TAU); c.fill();
    c.fillStyle='#2A1810'; c.beginPath(); c.arc(-14,-14,2.6,0,TAU); c.fill();
    c.fillStyle='#fff'; c.beginPath(); c.arc(-15,-15,0.95,0,TAU); c.fill();
    c.strokeStyle='#3A2415'; c.lineWidth=2.4; c.beginPath(); c.moveTo(-21,-21); c.lineTo(-8,-17.5); c.stroke();
    // whiskers
    c.strokeStyle='rgba(60,40,30,.5)'; c.lineWidth=1.6;
    c.beginPath(); c.moveTo(-24,-3); c.lineTo(-36,-5); c.moveTo(-24,0); c.lineTo(-36,2); c.stroke();
    // cheese wedge
    c.fillStyle='#FFD34E'; c.strokeStyle=OUT; c.lineWidth=2;
    c.beginPath(); c.moveTo(-27,13); c.lineTo(-2,9); c.lineTo(-8,32); c.closePath(); c.fill(); c.stroke();
    c.fillStyle='#E2A320';
    c.beginPath(); c.arc(-13,18,2.6,0,TAU); c.fill();
    c.beginPath(); c.arc(-10,25,1.9,0,TAU); c.fill();
    c.fillStyle='#FFE38A'; c.beginPath(); c.arc(-18.5,14.5,1.2,0,TAU); c.fill();
  }
  else if (type === 'squirrel'){
    const hop = Math.abs(Math.sin(t*11+ph))*5.5;
    c.translate(0, -hop + 2);
    // big bushy tail
    c.strokeStyle=OUT; c.lineWidth=18; c.beginPath(); c.moveTo(14,27); c.bezierCurveTo(41,29, 47,0, 34,-20); c.stroke();
    c.strokeStyle='#E08A3C'; c.lineWidth=13; c.beginPath(); c.moveTo(14,27); c.bezierCurveTo(41,29, 47,0, 34,-20); c.stroke();
    c.strokeStyle='#F6B36A'; c.lineWidth=5; c.beginPath(); c.moveTo(44,13); c.quadraticCurveTo(46,0, 36,-14); c.stroke();
    // feet
    c.fillStyle='#C9742A'; c.strokeStyle=OUT; c.lineWidth=1.8;
    c.beginPath(); c.ellipse(-5,37,6.5,4,0,0,TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(7,37,6.5,4,0,0,TAU); c.fill(); c.stroke();
    // body
    c.fillStyle='#E08A3C'; c.strokeStyle=OUT; c.lineWidth=2.1;
    c.beginPath(); c.ellipse(0,17,17,17,0,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#FFE9C8'; c.beginPath(); c.ellipse(-2,21,10,10,0,0,TAU); c.fill();
    // ears
    c.fillStyle='#E08A3C'; c.strokeStyle=OUT; c.lineWidth=2;
    c.beginPath(); c.moveTo(-21,-23); c.lineTo(-18,-38); c.lineTo(-5,-26); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-1,-27); c.lineTo(11,-38); c.lineTo(15,-23); c.closePath(); c.fill(); c.stroke();
    c.fillStyle='#F6C3A8';
    c.beginPath(); c.moveTo(-17,-25); c.lineTo(-15.5,-33); c.lineTo(-9,-27); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(2,-27); c.lineTo(8,-33); c.lineTo(11,-25); c.closePath(); c.fill();
    // head
    c.fillStyle='#E08A3C'; c.strokeStyle=OUT; c.lineWidth=2.1;
    c.beginPath(); c.arc(-4,-12,14.5,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#FFE9C8'; c.beginPath(); c.ellipse(-12,-5.5,8,6.8,0,0,TAU); c.fill();
    // eye
    c.fillStyle='#fff'; c.beginPath(); c.arc(-10,-15,4.8,0,TAU); c.fill();
    c.fillStyle='#2A1810'; c.beginPath(); c.arc(-12,-15,2.5,0,TAU); c.fill();
    c.fillStyle='#fff'; c.beginPath(); c.arc(-13,-16,0.9,0,TAU); c.fill();
    c.strokeStyle='#3A2415'; c.lineWidth=2.4; c.beginPath(); c.moveTo(-18,-22); c.lineTo(-5,-18.5); c.stroke();
    c.fillStyle='#4A2A12'; c.beginPath(); c.ellipse(-17.5,-7.5,2.4,1.9,0,0,TAU); c.fill();
    // acorn
    c.save(); c.translate(-20, 17); c.rotate(-0.2);
    c.fillStyle='#C98A4B'; c.strokeStyle=OUT; c.lineWidth=1.8;
    c.beginPath(); c.ellipse(0,4,7,8.4,0,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#7B4A24'; rrPath(c,-8.5,-5,17,7,3); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0,-5); c.lineTo(0,-9); c.stroke();
    c.restore();
  }
  else if (type === 'raccoon'){
    c.translate(0, 2);
    // fluffy striped tail
    const bp = (u)=>{ const v=1-u; return [ v*v*v*20 + 3*v*v*u*46 + 3*v*u*u*50 + u*u*u*36, v*v*v*28 + 3*v*v*u*28 + 3*v*u*u*2 + u*u*u*-16 ]; };
    for (let i=0;i<=10;i++){ const p=bp(i/10); c.fillStyle=OUT; c.beginPath(); c.arc(p[0],p[1], 17-5*(i/10), 0, TAU); c.fill(); }
    for (let i=0;i<=10;i++){ const p=bp(i/10); c.fillStyle = (Math.floor(i/2)%2===0) ? '#E7E9EC' : '#6E7279'; c.beginPath(); c.arc(p[0],p[1], 14.5-5*(i/10), 0, TAU); c.fill(); }
    // feet
    c.fillStyle='#3F4247'; c.strokeStyle=OUT; c.lineWidth=2.2;
    c.beginPath(); c.ellipse(-16,37,10,6,0,0,TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(16,37,10,6,0,0,TAU); c.fill(); c.stroke();
    // body
    c.fillStyle='#8E9299'; c.strokeStyle=OUT; c.lineWidth=2.4;
    c.beginPath(); c.ellipse(0,14,29,27,0,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#C5C9CE'; c.beginPath(); c.ellipse(0,20,18,17,0,0,TAU); c.fill();
    c.strokeStyle='rgba(90,95,100,.4)'; c.lineWidth=1.8;
    c.beginPath(); c.moveTo(-8,16); c.quadraticCurveTo(-6,24,-9,28); c.moveTo(8,16); c.quadraticCurveTo(6,24,9,28); c.stroke();
    // bandana
    c.fillStyle='#D9534F'; c.strokeStyle=OUT; c.lineWidth=2;
    c.beginPath(); c.moveTo(-22,-4); c.quadraticCurveTo(0,5,22,-4); c.lineTo(20,4); c.quadraticCurveTo(0,12,-20,4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(14,2); c.lineTo(25,10); c.lineTo(16,10); c.closePath(); c.fill(); c.stroke();
    // ears
    c.fillStyle='#6E7279'; c.strokeStyle=OUT; c.lineWidth=2.2;
    c.beginPath(); c.moveTo(-27,-32); c.lineTo(-22,-48); c.lineTo(-10,-36); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(10,-36); c.lineTo(22,-48); c.lineTo(27,-32); c.closePath(); c.fill(); c.stroke();
    // head
    c.fillStyle='#8E9299'; c.strokeStyle=OUT; c.lineWidth=2.4;
    c.beginPath(); c.ellipse(0,-20,27,22.5,0,0,TAU); c.fill(); c.stroke();
    // mask
    c.fillStyle='#3E4146';
    c.beginPath(); c.ellipse(-12,-22,11,9.5,0.12,0,TAU); c.fill();
    c.beginPath(); c.ellipse(12,-22,11,9.5,-0.12,0,TAU); c.fill();
    c.beginPath(); c.ellipse(0,-22,6,5,0,0,TAU); c.fill();
    // brows
    c.fillStyle='#EDEEF0';
    c.beginPath(); c.ellipse(-12,-32,7,3.2,0.25,0,TAU); c.fill();
    c.beginPath(); c.ellipse(12,-32,7,3.2,-0.25,0,TAU); c.fill();
    // eyes
    for (const s of [-1,1]){
      c.fillStyle='#fff'; c.beginPath(); c.arc(s*12,-22,4.6,0,TAU); c.fill();
      c.fillStyle='#1E1410'; c.beginPath(); c.arc(s*12-1.4,-22,2.5,0,TAU); c.fill();
      c.fillStyle='#fff'; c.beginPath(); c.arc(s*12-2.4,-23,0.9,0,TAU); c.fill();
    }
    // snout
    c.fillStyle='#D7DADE'; c.beginPath(); c.ellipse(0,-9,13,10,0,0,TAU); c.fill();
    c.fillStyle='#3A2A20'; c.beginPath(); c.ellipse(0,-13.5,4.2,3.2,0,0,TAU); c.fill();
    c.strokeStyle='#3A2415'; c.lineWidth=2; c.beginPath(); c.moveTo(-8,-6); c.quadraticCurveTo(0,-1,8,-6); c.stroke();
    c.fillStyle='#fff'; c.beginPath(); c.moveTo(-2.4,-4.6); c.lineTo(2.4,-4.6); c.lineTo(0,-0.6); c.closePath(); c.fill();
    // sack of croissants
    c.fillStyle='#C49A63'; c.strokeStyle=OUT; c.lineWidth=2.2;
    c.beginPath(); c.moveTo(-34,10); c.quadraticCurveTo(-24,26,-30,38); c.quadraticCurveTo(-48,38,-52,24); c.quadraticCurveTo(-46,12,-34,10); c.closePath(); c.fill(); c.stroke();
    drawCroissant(c, -43, 6, 0.5, t*1.2+ph);
    c.strokeStyle='#7A4A24'; c.lineWidth=2.3; c.beginPath(); c.moveTo(-42,13); c.lineTo(-38,20); c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------------------
// Card icons (drawn to a small canvas inside each DOM card)
// ---------------------------------------------------------------------------
function drawCardIcon(cv, id){
  const s = 96;
  cv.width = s*2; cv.height = s*2;
  const c = cv.getContext('2d');
  c.setTransform(2,0,0,2,0,0);
  c.clearRect(0,0,s,s);
  const bg = c.createRadialGradient(38,32,4, 48,48,50);
  bg.addColorStop(0,'#FFF7DC'); bg.addColorStop(1,'#F3C463');
  c.beginPath(); c.arc(48,48,43,0,TAU); c.fillStyle=bg; c.fill();
  c.lineWidth=5; c.strokeStyle='#C9831F'; c.stroke();
  c.lineWidth=2.2; c.strokeStyle='rgba(255,255,255,.75)'; c.beginPath(); c.arc(48,48,37.5,Math.PI*1.06,Math.PI*1.54); c.stroke();
  c.lineJoin='round'; c.lineCap='round';
  const bolt = (col, sc, ox, oy)=>{ c.save(); c.translate(ox,oy); c.scale(sc,sc); c.translate(-48,-48); c.beginPath(); c.moveTo(56,12); c.lineTo(30,52); c.lineTo(45,52); c.lineTo(39,84); c.lineTo(69,42); c.lineTo(52,42); c.lineTo(59,12); c.closePath(); c.fillStyle=col; c.fill(); c.lineWidth=4; c.strokeStyle=OUT; c.stroke(); c.restore(); };
  if (id === 'dmg'){
    bolt('#F2792B', 1.0, 0, 0);
  } else if (id === 'spd'){
    // clock + speed lines
    c.strokeStyle='#3F8C80'; c.lineWidth=5;
    c.beginPath(); c.moveTo(16,40); c.lineTo(30,40); c.moveTo(12,52); c.lineTo(28,52); c.moveTo(18,64); c.lineTo(30,64); c.stroke();
    c.fillStyle='#FFFDF6'; c.strokeStyle=OUT; c.lineWidth=4;
    c.beginPath(); c.arc(56,50,22,0,TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(56,50); c.lineTo(56,36); c.moveTo(56,50); c.lineTo(67,56); c.lineWidth=4.5; c.strokeStyle='#3F8C80'; c.stroke();
    c.fillStyle='#E2574C'; c.beginPath(); c.arc(56,50,3.5,0,TAU); c.fill();
  } else if (id === 'crit'){
    fillStar(c, 48, 48, 30, 4, '#F2792B', 0);
    starPath(c, 48, 48, 30, 4, 0); c.lineWidth=3.5; c.strokeStyle=OUT; c.stroke();
    fillStar(c, 48, 48, 14, 4, '#FFF3B0', 0);
    fillStar(c, 24, 30, 8, 4, '#FFD66B', 0.4);
    fillStar(c, 74, 68, 9, 4, '#FFD66B', 0.2);
  } else if (id === 'coin'){
    c.fillStyle='#F6B93B'; c.strokeStyle=OUT; c.lineWidth=4; c.beginPath(); c.arc(44,54,24,0,TAU); c.fill(); c.stroke();
    c.fillStyle='#FFD66B'; c.beginPath(); c.arc(44,54,16,0,TAU); c.fill();
    fillStar(c, 44, 54, 10, 5, '#C97F12', 0);
    // up arrow
    c.fillStyle='#3F9E58'; c.strokeStyle=OUT; c.lineWidth=3.5;
    c.beginPath(); c.moveTo(70,22); c.lineTo(82,36); c.lineTo(74,36); c.lineTo(74,46); c.lineTo(66,46); c.lineTo(66,36); c.lineTo(58,36); c.closePath(); c.fill(); c.stroke();
  } else if (id === 'slow'){
    // cream swirl
    c.fillStyle='#FFFDF6'; c.strokeStyle='#63B0A6'; c.lineWidth=4.5;
    c.beginPath(); c.arc(48,52,26,0,TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(48,52,17,0.4,5.6); c.stroke();
    c.beginPath(); c.arc(48,52,8,1.2,5.0); c.stroke();
    c.fillStyle='#63B0A6'; c.beginPath(); c.arc(48,52,3.6,0,TAU); c.fill();
    fillStar(c, 74, 24, 8, 4, '#BFE9F0', 0);
  } else if (id === 'splash'){
    c.fillStyle='#F4B85B'; c.strokeStyle=OUT; c.lineWidth=4;
    c.beginPath(); c.moveTo(48,18); c.quadraticCurveTo(72,48, 66,64); c.arc(48,64,18, 0.55, Math.PI-0.55, false); c.quadraticCurveTo(24,48, 48,18); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle='#D98A1C'; c.lineWidth=4;
    c.beginPath(); c.arc(48,64,26,0.15*Math.PI,0.85*Math.PI); c.stroke();
    c.strokeStyle='rgba(217,138,28,.55)'; c.lineWidth=3.5;
    c.beginPath(); c.arc(48,64,33,0.22*Math.PI,0.78*Math.PI); c.stroke();
    c.fillStyle='rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(40,50,4,7,-0.5,0,TAU); c.fill();
  } else if (id === 'pierce'){
    c.strokeStyle='#8B5A30'; c.lineWidth=5;
    c.beginPath(); c.moveTo(18,48); c.lineTo(74,48); c.stroke();
    c.fillStyle='#F2792B'; c.strokeStyle=OUT; c.lineWidth=3.5;
    c.beginPath(); c.moveTo(76,48); c.lineTo(58,36); c.lineTo(62,48); c.lineTo(58,60); c.closePath(); c.fill(); c.stroke();
    c.fillStyle='#FFF3DC'; c.strokeStyle=OUT; c.lineWidth=3;
    c.beginPath(); c.arc(34,48,9,0,TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(52,48,9,0,TAU); c.fill(); c.stroke();
  } else if (id === 'heal'){
    c.fillStyle='#F2564E'; c.strokeStyle=OUT; c.lineWidth=4;
    heartPath(c, 48, 50, 24); c.fill(); c.stroke();
    c.strokeStyle='#FFFDF6'; c.lineWidth=7;
    c.beginPath(); c.moveTo(48,38); c.lineTo(48,62); c.moveTo(36,50); c.lineTo(60,50); c.stroke();
  } else if (id === 'cat2'){
    c.save(); c.translate(48, 52); c.scale(0.62, 0.62);
    drawCat(c, 2, 0.2, {phase: 1.3});
    c.restore();
  } else if (id === 'free'){
    // ticket with paw
    c.save(); c.translate(48,48); c.rotate(-0.18);
    c.fillStyle='#FFF3B0'; c.strokeStyle=OUT; c.lineWidth=4;
    rrPath(c, -34, -22, 68, 44, 8); c.fill(); c.stroke();
    c.fillStyle='#F4B85B';
    c.beginPath(); c.ellipse(0, 5, 10, 8, 0, 0, TAU); c.fill();
    c.beginPath(); c.arc(-11,-5,5,0,TAU); c.fill();
    c.beginPath(); c.arc(-4,-11,5,0,TAU); c.fill();
    c.beginPath(); c.arc(4,-11,5,0,TAU); c.fill();
    c.beginPath(); c.arc(11,-5,5,0,TAU); c.fill();
    c.restore();
  }
}

// ---------------------------------------------------------------------------
// Pastry stand (the thing the thieves are after)
// ---------------------------------------------------------------------------
function drawPastryStand(c, x, y, w, t, shake){
  const s = w / 78;
  c.save();
  c.translate(x + (shake ? Math.sin(shake*50)*shake*7 : 0), y + 41*s);
  c.scale(s, s);
  c.lineJoin='round'; c.lineCap='round';
  // shadow
  c.fillStyle='rgba(50,25,8,.28)'; c.beginPath(); c.ellipse(0, 1, 34, 8, 0, 0, TAU); c.fill();
  // pedestal
  c.fillStyle='#8B5A30'; c.strokeStyle=OUT; c.lineWidth=2.4;
  rrPath(c,-6,-38,12,38,4); c.fill(); c.stroke();
  rrPath(c,-19,-5,38,8,4); c.fill(); c.stroke();
  // plate
  c.fillStyle='#F6E3BF'; c.strokeStyle=OUT; c.lineWidth=2.4;
  c.beginPath(); c.ellipse(0,-40,33,8.5,0,0,TAU); c.fill(); c.stroke();
  // cake
  c.fillStyle='#FFF1DA'; c.strokeStyle=OUT; c.lineWidth=2.2;
  rrPath(c,-21,-72,42,32,7); c.fill(); c.stroke();
  c.fillStyle='#F3B8C2'; c.fillRect(-21,-58,42,7);
  c.fillStyle='rgba(255,255,255,.65)'; c.fillRect(-19,-51,38,2.4);
  // cream top
  c.fillStyle='#FFFFFF'; c.strokeStyle=OUT; c.lineWidth=2.2;
  rrPath(c,-24,-80,48,12,6); c.fill(); c.stroke();
  // strawberries
  c.fillStyle='#E2574C'; c.strokeStyle=OUT; c.lineWidth=1.6;
  for (const sx of [-12,0,12]){ c.beginPath(); c.arc(sx,-83,5,0,TAU); c.fill(); c.stroke(); }
  // glass dome
  c.fillStyle='rgba(215,240,248,.22)';
  c.beginPath(); c.arc(0,-40,39,Math.PI,TAU); c.closePath(); c.fill();
  c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=2.6;
  c.beginPath(); c.arc(0,-40,39,Math.PI*1.12,Math.PI*1.36); c.stroke();
  c.strokeStyle='rgba(110,70,36,.55)'; c.lineWidth=2.6;
  c.beginPath(); c.arc(0,-40,39,Math.PI,TAU); c.stroke();
  c.fillStyle='#F2B93B'; c.strokeStyle=OUT; c.lineWidth=2;
  c.beginPath(); c.arc(0,-82,6.5,0,TAU); c.fill(); c.stroke();
  // heart topper
  c.fillStyle='#F08A7E'; c.strokeStyle=OUT; c.lineWidth=1.6;
  heartPath(c, 0, -94, 6.5); c.fill(); c.stroke();
  c.restore();
}

// ---------------------------------------------------------------------------
// Game state
// ---------------------------------------------------------------------------
const ENEMY = {
  sparrow: {hp:14, speed:0.082, coin:3, size:1.00, base:true},
  mouse:   {hp:26, speed:0.066, coin:4, size:1.08, base:true},
  squirrel:{hp:19, speed:0.115, coin:4, size:1.00, base:true},
  raccoon: {hp:300, speed:0.040, coin:28, size:1.42, boss:true}
};
const COLS = 4, ROWS = 3, CELLS = COLS*ROWS;

const G = {
  mode:'title',
  t:0, time:0, wave:1, coins:40, hearts:5, maxHearts:5,
  cats: new Array(CELLS).fill(null),
  enemies:[], proj:[], parts:[], floats:[], coinFx:[],
  queue:[], qi:0, waveTime:0, waveActive:false, clearedT:0, waveClearing:false,
  summonCount:0, summonCost:10, freeSummons:0,
  up:{dmg:1, spd:1, crit:0, coin:1, slow:0, splash:1, pierce:0},
  boost:0, speedMul:1,
  shake:0, hitstop:0, flash:0, hurtFlash:0, standShake:0,
  sel:-1, drag:null,
  banner:null,
  ad:null, adCb:null,
  cards:[], rerolled:false, cardsWave:1,
  reviveLeft:1,
  stats:{kills:0, coinsEarned:0, merges:0, summons:0, stolen:0},
  overT:0,
  best:0,
  bestWave:0, bestCoins:0, bestTier:1,
  dailyDate:'', dailyWave:0, dailyCoins:0,
  guideDone:false,
  paused:false, adBusy:null,
  guide:{active:false, t:0},
  runStartBestWave:0, runStartBestCoins:0, newRecord:false,
  titleConfetti:0,
  coinPop:0,
  boostSpark:0
};

try {
  G.best = parseInt(localStorage.getItem('ccd_best') || '0', 10) || 0;
  G.bestWave = parseInt(localStorage.getItem('ccd_best_wave') || '0', 10) || G.best || 0;
  G.bestCoins = parseInt(localStorage.getItem('ccd_best_coins') || '0', 10) || 0;
  G.bestTier = clamp(parseInt(localStorage.getItem('ccd_best_tier') || '1', 10) || 1, 1, 6);
  G.dailyDate = localStorage.getItem('ccd_daily_date') || '';
  G.dailyWave = parseInt(localStorage.getItem('ccd_daily_wave') || '0', 10) || 0;
  G.dailyCoins = parseInt(localStorage.getItem('ccd_daily_coins') || '0', 10) || 0;
  G.guideDone = localStorage.getItem('ccd_guide_done') === '1';
  const snd = localStorage.getItem('ccd_sound');
  if (snd === '0') Sound.enabled = false;
} catch(e){}

// ---------------------------------------------------------------------------
// Records (localStorage, one key per record; written only when a record grows)
// ---------------------------------------------------------------------------
function todayStr(){
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function saveLS(k, v){ try { localStorage.setItem(k, String(v)); } catch(e){} }
function rollDaily(){
  const today = todayStr();
  if (G.dailyDate !== today){
    G.dailyDate = today; G.dailyWave = 0; G.dailyCoins = 0;
    saveLS('ccd_daily_date', today); saveLS('ccd_daily_wave', '0'); saveLS('ccd_daily_coins', '0');
  }
}
function recordWave(n){
  rollDaily();
  let isNew = false;
  if (n > G.bestWave){ G.bestWave = n; saveLS('ccd_best_wave', n); saveLS('ccd_best', n); G.best = n; isNew = true; }
  if (n > G.dailyWave){ G.dailyWave = n; saveLS('ccd_daily_wave', n); }
  return isNew;
}
function recordCoins(total){
  rollDaily();
  let isNew = false;
  if (total > G.bestCoins){ G.bestCoins = total; saveLS('ccd_best_coins', total); isNew = true; }
  if (total > G.dailyCoins){ G.dailyCoins = total; saveLS('ccd_daily_coins', total); }
  return isNew;
}
function recordTier(tier){
  if (tier > G.bestTier){ G.bestTier = tier; saveLS('ccd_best_tier', tier); return true; }
  return false;
}
function spawnConfetti(n){
  const cols = ['#FFD66B','#F08A7E','#FFF3DC','#7FD37F','#7FC8E8','#FFB35A','#F6B3B0'];
  for (let i=0;i<n;i++){
    G.parts.push({kind:'confetti', x: rand(-0.05, 1.05)*L.W, y: rand(-0.22, 0.12)*L.H,
      vx: rand(-70, 70), vy: rand(60, 210), g: 150, age: 0, life: rand(1.1, 1.9),
      size: rand(5, 9.5), color: pick(cols), rot: rand(0, TAU), vr: rand(-8, 8), sway: rand(0, TAU)});
  }
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------
function cellRect(i){
  const t = L.tray, c = i % COLS, r = Math.floor(i / COLS);
  return {x: t.x + c*(t.cw + t.g), y: t.y + r*(t.ch + t.g), w: t.cw, h: t.ch};
}
function cellCenter(i){
  const r = cellRect(i);
  return {x: r.x + r.w/2, y: r.y + r.h/2};
}
function cellAt(x, y){
  const t = L.tray;
  if (x < t.x || y < t.y || x > t.x + t.w || y > t.y + t.h) return -1;
  const c = Math.floor((x - t.x) / (t.cw + t.g));
  const r = Math.floor((y - t.y) / (t.ch + t.g));
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return -1;
  const rx = x - (t.x + c*(t.cw + t.g)), ry = y - (t.y + r*(t.ch + t.g));
  if (rx > t.cw || ry > t.ch) return -1;
  return r*COLS + c;
}
function exOf(e){ const tr = L.track; return tr.x0 + e.pos * (tr.x1 - tr.x0); }
function enemyY(e){ const sc = (L.unit * e.size) / 100; return L.track.y - 0.42 * L.unit * e.size; }
function enemyScale(e){ return (L.unit * e.size) / 100; }
function frontEnemy(){
  let best = null;
  for (const e of G.enemies){ if (e.dead) continue; if (!best || e.pos < best.pos) best = e; }
  return best;
}
function addShake(v){ G.shake = Math.max(G.shake, v); }

// ---------------------------------------------------------------------------
// Waves
// ---------------------------------------------------------------------------
let uid = 1;
function hpMul(n){ return Math.pow(1.46, n-1); }
function makeWave(n){
  const isBoss = (n % 5 === 0);
  const list = [];
  let t = 1.15;
  const count = 4 + Math.round(n * 1.45);
  const gapBase = Math.max(0.52, 1.16 - n * 0.028);
  for (let i=0;i<count;i++){
    let type;
    const r = Math.random();
    if (n === 1) type = 'sparrow';
    else if (n === 2) type = r < 0.55 ? 'sparrow' : 'mouse';
    else if (n <= 4) type = r < 0.38 ? 'sparrow' : (r < 0.78 ? 'mouse' : 'squirrel');
    else type = r < 0.30 ? 'sparrow' : (r < 0.64 ? 'mouse' : 'squirrel');
    list.push({t, type});
    t += gapBase * rand(0.72, 1.28);
  }
  if (isBoss){
    list.push({t: Math.max(2.4, t * 0.55), type:'raccoon'});
    list.sort((a,b)=>a.t-b.t);
  }
  return list;
}
function spawnEnemy(type){
  const base = ENEMY[type];
  const n = G.wave;
  let hp = base.hp * hpMul(n);
  if (base.boss) hp *= 1 + 0.10 * Math.floor(n/5);
  hp = Math.round(hp);
  const e = { id: uid++, type, hp, maxHp: hp, pos: 1.05, speed: base.speed * rand(0.94, 1.06) * (1 + 0.010*(n-1)),
    slowT:0, slowAmt:0, flash:0, anim: Math.random()*10, phase: Math.random()*10, dead:false,
    coin: base.coin, boss: !!base.boss, size: base.size };
  G.enemies.push(e);
  return e;
}

// ---------------------------------------------------------------------------
// Combat
// ---------------------------------------------------------------------------
function fireCat(i, cat){
  const spec = CAT[cat.tier];
  const target = frontEnemy();
  if (!target) return;
  const p = cellCenter(i);
  const tx = exOf(target), ty = enemyY(target);
  const ox = p.x, oy = L.board.y - 6;
  const ang = Math.atan2(ty - oy, tx - ox);
  const crit = Math.random() < G.up.crit;
  let dmg = spec.dmg * G.up.dmg;
  if (crit) dmg *= 2.5;
  G.proj.push({
    kind: spec.shot, x: ox, y: oy, vx: Math.cos(ang), vy: Math.sin(ang),
    speed: spec.pspeed, dmg, crit, target, life: 2.6, r: spec.r * (L.unit/70),
    splash: spec.splash ? spec.splash * (L.unit/70) * G.up.splash : (G.up.splash > 1 && spec.splashF ? 60*(L.unit/70)*G.up.splash : 0),
    splashF: spec.splashF, slow: Math.max(spec.slow, G.up.slow),
    pierce: spec.pierce + G.up.pierce, hitIds: [], spin: Math.random()*TAU, trail: []
  });
  cat.fire = 1;
  cat.cd = (spec.cd / G.up.spd) * rand(0.9, 1.1);
  Sound.sfx('fire');
}

function hitEnemy(e, dmg, crit, p, hx, hy){
  if (e.dead) return;
  e.hp -= dmg;
  if (dmg > 0) e.flash = 1;
  if (p && p.slow){ e.slowT = Math.max(e.slowT, 1.6); e.slowAmt = Math.max(e.slowAmt, p.slow); }
  if (dmg > 0) G.floats.push({x: hx, y: hy - 14, text: (crit ? tr('crit') + ' ' : '') + Math.round(dmg), age:0, life: crit ? 0.85 : 0.6, crit, vy:-48, vx: rand(-10,10)});
  const n = crit ? 7 : 3;
  for (let i=0;i<n;i++){
    const a = rand(0,TAU), sp = rand(60, crit ? 260 : 170);
    G.parts.push({kind:'spark', x:hx, y:hy, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-24, g:220, age:0, life:rand(0.2,0.4), size:rand(2.2,4.6), color: crit ? '#FFE187' : '#FFF3DC'});
  }
  Sound.sfx(crit ? 'crit' : 'hit');
  if (crit){ G.hitstop = Math.max(G.hitstop, 0.045); addShake(3); }
  if (e.hp <= 0) killEnemy(e);
}

function doSplash(src, p){
  const hitX = exOf(src), hitY = enemyY(src);
  G.parts.push({kind:'ring', x:hitX, y:hitY, r0: 6, r1: Math.max(20, p.splash), age:0, life:0.28,
    color: p.slow ? 'rgba(190,240,250,.9)' : 'rgba(255,214,120,.85)', lw: 3});
  const list = G.enemies.slice();
  for (const e of list){
    if (e.dead || e === src) continue;
    const dx = exOf(e) - hitX, dy = enemyY(e) - hitY;
    if (dx*dx + dy*dy <= p.splash*p.splash) hitEnemy(e, p.dmg * (p.splashF||0.5), false, p, exOf(e), enemyY(e));
  }
}

function killEnemy(e){
  if (e.dead) return;
  e.dead = true;
  const sc = enemyScale(e);
  const ex = exOf(e), ey = enemyY(e);
  G.stats.kills++;
  Sound.sfx('kill');
  addShake(e.boss ? 9 : 1.8);
  const pn = e.boss ? 24 : 8;
  for (let i=0;i<pn;i++){
    const a = rand(0,TAU), sp = rand(40, e.boss ? 320 : 190);
    G.parts.push({kind:'dot', x:ex, y:ey, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-46, g:260, age:0, life:rand(0.3,0.62), size:rand(3,6.5),
      color: pick(['#FFF3DC','#FFD66B','#F4B85B','#E8D3B0'])});
  }
  G.parts.push({kind:'ring', x:ex, y:ey, r0: 8*sc, r1: 46*sc, age:0, life:0.32, color:'rgba(255,230,170,.9)', lw:3});
  let val = Math.round(e.coin * (1 + 0.07*(G.wave-1)) * G.up.coin);
  if (G.boost > 0) val *= 2;
  const n = e.boss ? 12 : (val >= 6 ? 2 : 1);
  for (let i=0;i<n;i++) dropCoin(ex + rand(-16,16), ey + rand(-12,12), Math.max(1, Math.round(val/n)), i*0.05);
  if (e.boss){
    G.floats.push({x: ex, y: ey-44, text: tr('jackpot'), age:0, life:1.2, crit:true, vy:-36, vx:0, gold:true});
    Sound.sfx('boom');
    G.flash = 0.45;
  }
  G.enemies = G.enemies.filter(x => x !== e);
}

function dropCoin(x, y, val, delay, pure){
  G.coinFx.push({x, y, t: -(delay||0), dur: 0.52, val, spin: rand(0,TAU), sx: 1});
}

function stealPastry(e){
  G.hearts = Math.max(0, G.hearts - 1);
  G.stats.stolen++;
  G.hurtFlash = 1;
  G.standShake = 1;
  addShake(9);
  Sound.sfx('hurt');
  const sx = L.stand.x, sy = L.stand.y - L.stand.w*0.5;
  for (let i=0;i<14;i++){
    const a = rand(0,TAU), sp = rand(40, 230);
    G.parts.push({kind: i%3? 'dot':'spark', x:sx + rand(-14,14), y:sy + rand(-20,20), vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-60, g:280, age:0, life:rand(0.35,0.7), size:rand(3,6),
      color: pick(['#F3B8C2','#FFF1DA','#E2574C','#FFD66B'])});
  }
  G.parts.push({kind:'ring', x:sx, y:sy, r0: 8, r1: L.stand.w*1.3, age:0, life:0.4, color:'rgba(255,150,130,.9)', lw:4});
  G.floats.push({x:sx + 10, y:sy - 30, text:'-1', age:0, life:0.9, crit:true, vy:-42, vx:0, hurt:true});
  updateHud();
  if (G.hearts <= 0) gameOver();
}

function updateEnemies(dt){
  for (const e of G.enemies){
    e.anim += dt;
    e.flash = Math.max(0, e.flash - dt*9);
    let sp = e.speed;
    if (e.slowT > 0){ e.slowT -= dt; sp *= (1 - e.slowAmt); }
    e.pos -= sp * dt;
    if (e.pos <= 0.012){
      e.dead = true;
      stealPastry(e);
      if (G.mode !== 'play') { G.enemies = G.enemies.filter(x=>!x.dead); return; }
    }
  }
  if (G.enemies.some(e=>e.dead)) G.enemies = G.enemies.filter(e=>!e.dead);
}

function updateProjectiles(dt){
  for (let i=G.proj.length-1; i>=0; i--){
    const p = G.proj[i];
    p.life -= dt;
    if (p.life <= 0){ G.proj.splice(i,1); continue; }
    if (p.kind !== 'bolt' && p.target && !p.target.dead && G.enemies.indexOf(p.target) >= 0){
      const tx = exOf(p.target), ty = enemyY(p.target);
      const desired = Math.atan2(ty - p.y, tx - p.x);
      let cur = Math.atan2(p.vy, p.vx);
      let d = desired - cur;
      while (d > Math.PI) d -= TAU;
      while (d < -Math.PI) d += TAU;
      const turn = 12 * dt;
      cur += clamp(d, -turn, turn);
      p.vx = Math.cos(cur); p.vy = Math.sin(cur);
    }
    let remaining = p.speed * dt;
    let dead = false;
    while (remaining > 0 && !dead){
      const step = Math.min(remaining, 14);
      remaining -= step;
      p.x += p.vx * step; p.y += p.vy * step;
      p.spin += dt * 9;
      if (p.y < L.battle.y - 30 || p.x < -50 || p.x > L.W + 50){ dead = true; break; }
      for (const e of G.enemies){
        if (e.dead || p.hitIds.indexOf(e.id) >= 0) continue;
        const sc = enemyScale(e);
        const ex = exOf(e), ey = enemyY(e);
        const rr = Math.max(18*sc, p.r) + (e.boss ? 8*sc : 0);
        const dx = p.x - ex, dy = p.y - ey;
        if (dx*dx + dy*dy < rr*rr){
          hitEnemy(e, p.dmg, p.crit, p, p.x, p.y);
          p.hitIds.push(e.id);
          if (p.splash > 0 && !e.dead) doSplash(e, p);
          if (p.kind === 'bolt' && p.pierce > 0){ p.pierce--; }
          else { dead = true; break; }
        }
      }
    }
    if (dead) G.proj.splice(i,1);
  }
}

// ---------------------------------------------------------------------------
// Economy / board actions
// ---------------------------------------------------------------------------
function addCat(idx, tier, silent){
  G.cats[idx] = {tier, cd: rand(0.12, 0.5), phase: rand(0, 9), fire: 0, pop: silent ? 0 : 1};
}
function emptyCells(){
  const out = [];
  for (let i=0;i<CELLS;i++) if (!G.cats[i]) out.push(i);
  return out;
}
function denyButton(btn){
  if (!btn) return;
  btn.classList.remove('deny');
  void btn.offsetWidth;
  btn.classList.add('deny');
  setTimeout(()=> btn.classList.remove('deny'), 320);
}

function summon(){
  if (G.mode !== 'play' || G.ad || G.adBusy || G.paused) return;
  const empties = emptyCells();
  if (!empties.length){ denyButton(el.btnSummon); Sound.sfx('bad'); return; }
  const free = G.freeSummons > 0;
  if (!free && G.coins < G.summonCost){ denyButton(el.btnSummon); Sound.sfx('bad'); return; }
  if (free) G.freeSummons--; else G.coins -= G.summonCost;
  G.summonCount++;
  G.summonCost = Math.min(44, 10 + 2*Math.floor(G.summonCount/3));
  G.stats.summons++;
  let tier = 1;
  const p2 = G.wave >= 4 ? Math.min(0.26, 0.045*(G.wave-3)) : 0;
  if (Math.random() < p2) tier = 2;
  const idx = pick(empties);
  addCat(idx, tier, false);
  const p = cellCenter(idx);
  for (let i=0;i<10;i++){
    const a = rand(0,TAU), sp = rand(30,120);
    G.parts.push({kind: i%2 ? 'spark' : 'dot', x:p.x, y:p.y+6, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-50, g:120, age:0, life:rand(0.3,0.55), size:rand(2.5,5), color: pick(['#FFF3DC','#FFD66B','#FFE9A8'])});
  }
  G.parts.push({kind:'ring', x:p.x, y:p.y+10, r0: 6, r1: L.tray.cw*0.6, age:0, life:0.3, color:'rgba(255,240,200,.8)', lw:2.5});
  Sound.sfx('summon');
  updateHud();
}

function grantCat(tier){
  const empties = emptyCells();
  if (empties.length){
    const idx = pick(empties);
    addCat(idx, tier, false);
    const p = cellCenter(idx);
    G.parts.push({kind:'ring', x:p.x, y:p.y+10, r0: 6, r1: L.tray.cw*0.7, age:0, life:0.35, color:'rgba(255,220,120,.95)', lw:3});
    for (let i=0;i<12;i++){ const a=rand(0,TAU), sp=rand(40,150); G.parts.push({kind:'spark', x:p.x, y:p.y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-40, g:160, age:0, life:rand(0.35,0.6), size:rand(2.5,5), color:'#FFE187'}); }
  } else {
    // upgrade the lowest tier cat
    let bestIdx = -1, bestTier = 99;
    for (let i=0;i<CELLS;i++){ const cat = G.cats[i]; if (cat && cat.tier < 6 && cat.tier < bestTier){ bestTier = cat.tier; bestIdx = i; } }
    if (bestIdx >= 0){
      const cat = G.cats[bestIdx];
      cat.tier++; cat.pop = 1; cat.cd = 0.1;
      const p = cellCenter(bestIdx);
      mergeBurst(p.x, p.y, cat.tier);
      if (recordTier(cat.tier)){ spawnConfetti(16); AdAdapter.happytime(); }
    }
  }
  updateHud();
}

function healHearts(n){
  if (G.hearts < G.maxHearts){
    G.hearts = Math.min(G.maxHearts, G.hearts + n);
  } else {
    G.maxHearts = Math.min(8, G.maxHearts + 1);
    G.hearts = Math.min(G.maxHearts, G.hearts + 1);
  }
  Sound.sfx('heal');
  // heart sparkles over tray
  for (let i=0;i<14;i++){ const x = L.tray.x + rand(0, L.tray.w), y = L.tray.y + rand(0, L.tray.h*0.6); G.parts.push({kind:'heart', x, y, vx: rand(-20,20), vy: rand(-70,-30), g:0, age:0, life: rand(0.6,1.0), size: rand(4,7), color: pick(['#F2564E','#FF9B8E','#FFD3CB'])}); }
  updateHud();
}

function mergeBurst(x, y, tier){
  G.parts.push({kind:'ring', x, y, r0: 8, r1: L.tray.cw*1.15, age:0, life:0.45, color:'rgba(255,224,130,.95)', lw: 5});
  G.parts.push({kind:'ring', x, y, r0: 4, r1: L.tray.cw*0.72, age:0, life:0.32, color:'rgba(255,255,240,.9)', lw: 3});
  const n = 14 + tier*2;
  for (let i=0;i<n;i++){
    const a = rand(0,TAU), sp = rand(70, 280);
    G.parts.push({kind: i%2 ? 'spark' : 'star', x, y, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp - 60, g: 240, age:0, life: rand(0.4, 0.8), size: rand(3, 7), color: pick(['#FFE187','#FFF3DC','#FFD05A','#FFFFFF'])});
  }
  // golden rays
  G.parts.push({kind:'rays', x, y, age:0, life:0.4, r1: L.tray.cw*1.25, n: 10});
  G.floats.push({x, y: y - L.tray.ch*0.34, text: 'Lv.' + tier, age:0, life: 0.95, crit:true, vy:-42, vx:0, gold:true});
  addShake(tier >= 5 ? 6 : 2.5);
  G.flash = Math.max(G.flash, tier >= 5 ? 0.28 : 0.12);
}

function mergeOrMove(from, to){
  if (from < 0 || to < 0 || from === to) return false;
  if (G.mode !== 'play' || G.ad || G.adBusy || G.paused) return false;
  const a = G.cats[from];
  if (!a) return false;
  const b = G.cats[to];
  if (b){
    if (a.tier === b.tier && a.tier < 6){
      const newTier = a.tier + 1;
      G.cats[to] = {tier: newTier, cd: 0.12, phase: rand(0,9), fire: 0, pop: 1};
      G.cats[from] = null;
      G.stats.merges++;
      const p = cellCenter(to);
      mergeBurst(p.x, p.y, newTier);
      Sound.sfx('merge', newTier);
      const isNewTier = recordTier(newTier);
      if (isNewTier){
        G.floats.push({x:p.x, y:p.y - L.tray.ch*0.62, text: tr('tierUnlocked', {n:newTier}), age:0, life:1.35, crit:true, vy:-36, vx:0, gold:true});
        spawnConfetti(22);
        AdAdapter.happytime();
      }
      // first successful merge ends the beginner guide for good
      if (G.guide.active){ G.guide.active = false; }
      if (!G.guideDone){ G.guideDone = true; saveLS('ccd_guide_done', '1'); }
      updateHud();
      return true;
    } else if (a.tier === b.tier && a.tier === 6){
      // both max tier: swap (no-op visually) with tiny bounce
      const p = cellCenter(to);
      G.cats[to] = a; G.cats[from] = b; a.pop = 0.5; b.pop = 0.5; a.cd = Math.max(a.cd, 0.05); b.cd = Math.max(b.cd, 0.05);
      Sound.sfx('place');
      return true;
    } else {
      // swap different tiers
      G.cats[to] = a; G.cats[from] = b;
      a.pop = 0.45; b.pop = 0.45;
      Sound.sfx('place');
      return true;
    }
  } else {
    G.cats[to] = a; G.cats[from] = null;
    a.pop = 0.35;
    const p = cellCenter(to);
    G.parts.push({kind:'ring', x:p.x, y:p.y+8, r0: 4, r1: L.tray.cw*0.45, age:0, life:0.22, color:'rgba(255,240,200,.7)', lw:2});
    Sound.sfx('place');
    return true;
  }
}

// pair hint: which cells have a same-tier partner
function mergeableSet(){
  const set = new Set();
  const tiers = {};
  for (let i=0;i<CELLS;i++){
    const cat = G.cats[i];
    if (!cat) continue;
    if (!tiers[cat.tier]) tiers[cat.tier] = [];
    tiers[cat.tier].push(i);
  }
  for (const k in tiers){
    if (tiers[k].length >= 2 && +k < 6) for (const i of tiers[k]) set.add(i);
  }
  return set;
}

// ---------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------
const CARDS = [
  {id:'dmg',    icon:'dmg',    weight:10, apply(){ G.up.dmg *= 1.20; }},
  {id:'spd',    icon:'spd',    weight:10, apply(){ G.up.spd *= 1.18; }},
  {id:'crit',   icon:'crit',   weight:8,  elig:()=> G.up.crit < 0.599, apply(){ G.up.crit += 0.15; }},
  {id:'coin',   icon:'coin',   weight:8,  apply(){ G.up.coin *= 1.35; }},
  {id:'slow',   icon:'slow',   weight:6,  elig:()=> G.up.slow < 0.45, apply(){ G.up.slow += 0.2; }},
  {id:'splash', icon:'splash', weight:6,  elig:()=> G.up.splash < 2.25, apply(){ G.up.splash += 0.4; }},
  {id:'pierce', icon:'pierce', weight:5,  elig:()=> G.up.pierce < 3, apply(){ G.up.pierce += 1; }},
  {id:'heal',   icon:'heal',   weight:7,  apply(){ healHearts(2); }},
  {id:'cat2',   icon:'cat2',   weight:8,  apply(){ grantCat(2); }},
  {id:'free',   icon:'free',   weight:7,  apply(){ G.freeSummons += 3; }}
];

function rollCards(n){
  const pool = CARDS.filter(c => !c.elig || c.elig());
  const out = [];
  while (out.length < n && pool.length){
    let total = 0; for (const c of pool) total += c.weight;
    let r = Math.random()*total;
    let idx = 0;
    for (let i=0;i<pool.length;i++){ r -= pool[i].weight; if (r <= 0){ idx = i; break; } }
    out.push(pool.splice(idx,1)[0]);
  }
  let guard = 0;
  while (out.length < n && guard++ < 5) out.push(pick(CARDS));
  return out;
}

function renderCards(){
  el.cardsRow.innerHTML = '';
  G.cards.forEach((card, i)=>{
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card';
    b.style.animationDelay = (i*0.08) + 's';
    const cv = document.createElement('canvas');
    cv.className = 'card-ico';
    drawCardIcon(cv, card.icon);
    const wrap = document.createElement('span');
    wrap.className = 'card-text';
    const t = document.createElement('span'); t.className = 'card-title'; t.textContent = tr('card_' + card.id + '_t');
    const d = document.createElement('span'); d.className = 'card-desc'; d.textContent = tr('card_' + card.id + '_d');
    wrap.appendChild(t); wrap.appendChild(d);
    b.appendChild(cv); b.appendChild(wrap);
    b.addEventListener('click', ()=> chooseCard(i));
    el.cardsRow.appendChild(b);
  });
}

function openCards(){
  G.mode = 'cards';
  G.sel = -1; G.drag = null;
  G.cardsWave = G.wave;
  G.cards = rollCards(3);
  G.rerolled = false;
  renderCards();
  el.cardsWave.textContent = G.wave;
  el.btnReroll.disabled = false;
  el.cardsOverlay.classList.remove('hidden');
  el.btnPause.classList.add('hidden');
  AdAdapter.gameplayStop();
  Sound.sfx('card');
}

function chooseCard(i){
  if (G.mode !== 'cards' || G.ad || G.adBusy || G.paused) return;
  const card = G.cards[i];
  if (!card) return;
  Sound.sfx('card');
  card.apply();
  el.cardsOverlay.classList.add('hidden');
  G.mode = 'play';
  updateHud();
  beginWave(G.wave + 1);
}

function requestReroll(){
  if (G.mode !== 'cards' || G.rerolled || G.ad || G.adBusy) return;
  startAd('reroll', ()=>{
    G.rerolled = true;
    const prev = G.cards.map(c=>c.id).join(',');
    let tries = 0;
    do { G.cards = rollCards(3); tries++; } while (G.cards.map(c=>c.id).join(',') === prev && tries < 6);
    renderCards();
    el.btnReroll.disabled = true;
    Sound.sfx('card');
  });
}

// ---------------------------------------------------------------------------
// Waves & flow
// ---------------------------------------------------------------------------
function beginWave(n){
  G.wave = n;
  G.queue = makeWave(n);
  G.qi = 0; G.waveTime = 0; G.waveActive = true; G.waveClearing = false;
  const boss = (n % 5 === 0);
  G.banner = {kind: boss ? 'boss' : 'wave', wave: n, t: 0, dur: boss ? 2.2 : 1.5};
  recordWave(n);
  el.btnPause.classList.remove('hidden');
  if (G.mode === 'play' && !G.paused) AdAdapter.gameplayStart();
  if (boss){ Sound.sfx('boss'); addShake(6); } else Sound.sfx('wave');
  updateHud();
}

function startGame(){
  G.mode = 'play';
  G.t = 0; G.time = 0;
  G.wave = 1;
  G.coins = 40; G.hearts = 5; G.maxHearts = 5;
  G.cats = new Array(CELLS).fill(null);
  G.enemies = []; G.proj = []; G.parts = []; G.floats = []; G.coinFx = [];
  G.queue = []; G.qi = 0; G.waveTime = 0; G.waveActive = false; G.clearedT = 0; G.waveClearing = false;
  G.summonCount = 0; G.summonCost = 10; G.freeSummons = 0;
  G.up = {dmg:1, spd:1, crit:0, coin:1, slow:0, splash:1, pierce:0};
  G.boost = 0; G.speedMul = 1;
  G.shake = 0; G.hitstop = 0; G.flash = 0; G.hurtFlash = 0; G.standShake = 0;
  G.sel = -1; G.drag = null; G.banner = null; G.ad = null; G.adCb = null;
  G.cards = []; G.rerolled = false; G.cardsWave = 1;
  G.reviveLeft = 1;
  G.stats = {kills:0, coinsEarned:0, merges:0, summons:0, stolen:0};
  G.overT = 0; G.coinPop = 0; G.boostSpark = 0;
  G.paused = false; G.adBusy = null;
  G.runStartBestWave = G.bestWave; G.runStartBestCoins = G.bestCoins;
  G.newRecord = false;
  G.guide = {active: !G.guideDone, t: 0};
  G.titleConfetti = 0;
  addCat(5, 1, true); addCat(6, 1, true);
  el.cardsOverlay.classList.add('hidden');
  el.adOverlay.classList.add('hidden');
  el.overOverlay.classList.add('hidden');
  el.pauseOverlay.classList.add('hidden');
  el.overOverlay.querySelector('.over-panel').classList.remove('revived');
  el.titleOverlay.classList.add('hidden');
  el.hud.classList.remove('hidden');
  el.controls.classList.remove('hidden');
  el.btnPause.classList.remove('hidden');
  el.btnPause.classList.remove('on');
  el.btnSpeed.classList.remove('on');
  buildHearts();
  Sound.unlock();
  updateHud();
  beginWave(1);
}

function gameOver(){
  if (G.mode !== 'play') return;
  G.mode = 'over';
  G.drag = null; G.sel = -1;
  G.overT = 0;
  Sound.sfx('hurt');
  addShake(10);
  AdAdapter.gameplayStop();
  el.btnPause.classList.add('hidden');
  if (G.guide.active) G.guide.active = false;
  // ---- records: best wave / best coins / unlocked tier ----
  G.newRecord = (G.wave > G.runStartBestWave) || (G.stats.coinsEarned > G.runStartBestCoins);
  recordWave(G.wave);
  recordCoins(G.stats.coinsEarned);
  if (G.newRecord){
    spawnConfetti(110);
    saveLS('ccd_record_flash', todayStr());
    try { sessionStorage.setItem('ccd_new_record', '1'); } catch(e){}
    AdAdapter.happytime();
  }
  el.overWave.textContent = G.wave;
  el.overCoins.textContent = G.stats.coinsEarned;
  el.overMerges.textContent = G.stats.merges;
  const panel = el.overOverlay.querySelector('.over-panel');
  panel.classList.toggle('revived', G.reviveLeft <= 0);
  el.btnRevive.classList.toggle('hidden', G.reviveLeft <= 0);
  refreshOverTexts();
  el.overOverlay.classList.remove('hidden');
  updateHud();
}

function refreshOverTexts(){
  el.overHint.textContent = G.reviveLeft > 0 ? tr('overHintRevive') : tr('overHintNoRevive');
  const hasBest = G.bestWave > 0 || G.bestCoins > 0;
  el.overBest.classList.toggle('hidden', !hasBest);
  el.overBest.textContent = tr('bestLine', {w: G.bestWave, c: G.bestCoins});
  el.overRecord.classList.toggle('hidden', !G.newRecord);
  el.overRecord.textContent = tr('newRecord');
}

function doRevive(){
  if (G.mode !== 'over') return;
  G.reviveLeft--;
  G.mode = 'play';
  G.paused = false;
  G.hearts = Math.min(G.maxHearts, Math.max(3, G.hearts));
  el.overOverlay.classList.add('hidden');
  el.btnPause.classList.remove('hidden');
  AdAdapter.gameplayStart();
  const cx = L.battle.x + L.battle.w/2, cy = L.battle.y + L.battle.h*0.52;
  const R = Math.max(L.W, L.battle.w) * 0.8;
  G.parts.push({kind:'ring', x:cx, y:cy, r0: 24, r1: R, age:0, life: 0.75, color:'rgba(255,220,120,.95)', lw: 12});
  G.parts.push({kind:'ring', x:cx, y:cy, r0: 10, r1: R*0.7, age:0, life: 0.55, color:'rgba(255,255,240,.95)', lw: 5});
  G.flash = 0.85; addShake(14);
  Sound.sfx('revive'); Sound.sfx('boom');
  for (const e of G.enemies.slice()) killEnemy(e);
  G.proj.length = 0;
  G.qi = G.queue.length;
  G.waveClearing = false;
  for (let i=0;i<26;i++){
    const a = rand(0,TAU), sp = rand(120, 520);
    G.parts.push({kind:'star', x:cx, y:cy, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, g:120, age:0, life: rand(0.4,0.8), size: rand(3,7), color: pick(['#FFE187','#FFF3DC','#FFD05A'])});
  }
  updateHud();
}

// ---------------------------------------------------------------------------
// Ad adapter — CrazyGames / Poki plugin bridge (safe mock preview when absent)
//   One-line portal hookup (see CRAZYGAMES_POKI_PITCH_SHEET.md):
//     load the portal SDK script, then
//     CCD_AD_ADAPTER.install({ provider:'crazygames', sdk: window.CrazyGames, midgameEvery: 5 })
//   (auto-installed at boot when window.CrazyGames / window.PokiSDK exist)
// ---------------------------------------------------------------------------
const AdAdapter = {
  provider: 'mock', sdk: null, midgameEvery: 0, mockDuration: 1.5, started: false,
  install(opts){
    opts = opts || {};
    this.provider = opts.provider || (opts.sdk ? 'custom' : 'mock');
    this.sdk = opts.sdk || null;
    if (opts.midgameEvery != null) this.midgameEvery = Math.max(0, opts.midgameEvery | 0);
    if (opts.mockDuration != null) this.mockDuration = Math.max(0.1, +opts.mockDuration || 1.5);
    this.started = false;
    if (this.provider === 'poki' && this.sdk && typeof this.sdk.gameLoadingFinished === 'function'){
      try { this.sdk.gameLoadingFinished(); } catch(e){}
    }
    return this;
  },
  autoInstall(){
    try {
      if (window.CCD_AD_CONFIG && window.CCD_AD_CONFIG.sdk) return this.install(window.CCD_AD_CONFIG);
      if (window.CrazyGames && window.CrazyGames.ad && window.CrazyGames.game){
        return this.install({provider:'crazygames', sdk: window.CrazyGames, midgameEvery: 5});
      }
      if (window.PokiSDK && typeof window.PokiSDK.rewardedBreak === 'function'){
        return this.install({provider:'poki', sdk: window.PokiSDK, midgameEvery: 5});
      }
    } catch(e){}
    return this;
  },
  isReal(){ return this.provider !== 'mock' && !!this.sdk; },
  rewarded(kind, done){
    if (!this.isReal()) return false;
    let settled = false;
    const finish = ok => { if (settled) return; settled = true; try { done(!!ok); } catch(e){} };
    try {
      const sdk = this.sdk;
      if (this.provider === 'poki'){
        if (typeof sdk.rewardedBreak !== 'function'){ finish(false); return true; }
        Promise.resolve(sdk.rewardedBreak()).then(v => finish(v !== false)).catch(() => finish(false));
        return true;
      }
      if (this.provider === 'crazygames' || (sdk.ad && typeof sdk.ad.requestAd === 'function')){
        if (sdk.ad && typeof sdk.ad.requestAd === 'function'){
          sdk.ad.requestAd('rewarded', {
            adStarted(){}, adFinished(){ finish(true); }, adError(){ finish(false); }
          });
          return true;
        }
        finish(false); return true;
      }
      if (typeof sdk.rewarded === 'function'){ sdk.rewarded(kind, finish); return true; }
    } catch(e){ finish(false); return true; }
    return false;
  },
  midgame(done){
    let settled = false;
    const finish = ok => { if (settled) return; settled = true; try { done(!!ok); } catch(e){} };
    if (!this.isReal()){ finish(true); return; }
    try {
      const sdk = this.sdk;
      if (this.provider === 'poki'){
        if (typeof sdk.commercialBreak === 'function') Promise.resolve(sdk.commercialBreak()).then(()=>finish(true)).catch(()=>finish(true));
        else finish(true);
        return;
      }
      if (this.provider === 'crazygames' || (sdk.ad && typeof sdk.ad.requestAd === 'function')){
        if (sdk.ad && typeof sdk.ad.requestAd === 'function'){
          sdk.ad.requestAd('midgame', { adStarted(){}, adFinished(){ finish(true); }, adError(){ finish(true); } });
        } else finish(true);
        return;
      }
      if (typeof sdk.midgame === 'function'){ sdk.midgame(finish); return; }
      finish(true);
    } catch(e){ finish(true); }
  },
  gameplayStart(){
    if (this.started) return; this.started = true;
    try {
      const s = this.sdk; if (!this.isReal()) return;
      if (this.provider === 'poki'){ if (typeof s.gameplayStart === 'function') s.gameplayStart(); }
      else if (this.provider === 'crazygames'){ if (s.game && typeof s.game.gameplayStart === 'function') s.game.gameplayStart(); }
      else if (typeof s.gameplayStart === 'function') s.gameplayStart();
    } catch(e){}
  },
  gameplayStop(){
    if (!this.started) return; this.started = false;
    try {
      const s = this.sdk; if (!this.isReal()) return;
      if (this.provider === 'poki'){ if (typeof s.gameplayStop === 'function') s.gameplayStop(); }
      else if (this.provider === 'crazygames'){ if (s.game && typeof s.game.gameplayStop === 'function') s.game.gameplayStop(); }
      else if (typeof s.gameplayStop === 'function') s.gameplayStop();
    } catch(e){}
  },
  happytime(){
    try { if (this.provider === 'crazygames' && this.sdk && this.sdk.game && typeof this.sdk.game.happytime === 'function') this.sdk.game.happytime(); } catch(e){}
  }
};
window.CCD_AD_ADAPTER = AdAdapter;

// ---------------------------------------------------------------------------
// Rewarded / midgame ads — real portal SDK first, safe 1.5 s mock otherwise
// ---------------------------------------------------------------------------
function startAd(kind, cb){
  if (G.ad || G.adBusy) return;
  Sound.unlock();
  AdAdapter.gameplayStop();
  Sound.sfx('ad');
  if (AdAdapter.isReal()){
    G.adBusy = kind;
    const handled = AdAdapter.rewarded(kind, (ok)=>{
      G.adBusy = null;
      if (G.mode === 'play' && !G.paused) AdAdapter.gameplayStart();
      if (ok){ try { cb(); } catch(e){} }
      updateHud();
    });
    if (!handled){ G.adBusy = null; if (G.mode === 'play' && !G.paused) AdAdapter.gameplayStart(); }
    return;
  }
  G.ad = {kind, t: 0, dur: AdAdapter.mockDuration || 1.5};
  G.adCb = cb;
  el.adSub.textContent = tr('adSub_' + kind);
  el.adFill.style.width = '0%';
  el.adOverlay.classList.remove('hidden');
}

function updateAd(dt){
  if (!G.ad) return;
  G.ad.t += dt;
  const p = clamp(G.ad.t / G.ad.dur, 0, 1);
  el.adFill.style.width = (p*100).toFixed(1) + '%';
  if (G.ad.t >= G.ad.dur){
    const cb = G.adCb;
    G.ad = null; G.adCb = null;
    el.adOverlay.classList.add('hidden');
    if (G.mode === 'play' && !G.paused) AdAdapter.gameplayStart();
    if (cb) cb();
  }
}

function requestBoost(){
  if (G.mode !== 'play' || G.ad || G.adBusy || G.paused) return;
  startAd('boost', ()=>{
    G.boost = Math.max(G.boost, 15);
    G.boostSpark = 1;
    Sound.sfx('ad');
    const cx = L.battle.x + L.battle.w/2, cy = L.battle.y + L.battle.h/2;
    G.floats.push({x: cx, y: cy, text: tr('doubleCoins'), age:0, life: 1.2, crit:true, vy:-30, vx:0, gold:true});
    updateHud();
  });
}

function requestRevive(){
  if (G.mode !== 'over' || G.ad || G.adBusy || G.reviveLeft <= 0) return;
  startAd('revive', doRevive);
}

function toggleSpeed(){
  if (G.mode !== 'play' || G.paused || G.adBusy) return;
  G.speedMul = G.speedMul === 1 ? 2 : 1;
  Sound.sfx('select');
  updateHud();
}

// ---------------------------------------------------------------------------
// FX update
// ---------------------------------------------------------------------------
function updateFx(dt){
  // particles
  for (let i=G.parts.length-1;i>=0;i--){
    const p = G.parts[i];
    p.age += dt;
    if (p.age >= p.life){ G.parts.splice(i,1); continue; }
    if (p.kind === 'ring' || p.kind === 'rays') continue;
    p.x += (p.vx||0)*dt; p.y += (p.vy||0)*dt;
    p.vy += (p.g||0)*dt;
    if (p.kind === 'dot' || p.kind === 'star') p.vx *= (1 - 1.2*dt);
    if (p.kind === 'confetti'){ p.rot = (p.rot||0) + (p.vr||0)*dt; p.x += Math.sin(p.age*6 + (p.sway||0))*30*dt; }
  }
  // floaters
  for (let i=G.floats.length-1;i>=0;i--){
    const f = G.floats[i];
    f.age += dt;
    if (f.age >= f.life){ G.floats.splice(i,1); continue; }
    f.y += f.vy * dt; f.x += (f.vx||0) * dt;
    f.vy *= (1 - 1.6*dt);
  }
  // flying coins
  const target = getCoinTarget();
  for (let i=G.coinFx.length-1;i>=0;i--){
    const c = G.coinFx[i];
    c.t += dt / c.dur;
    if (c.t >= 1){
      G.coins += c.val;
      G.stats.coinsEarned += c.val;
      G.coinPop = 1;
      if (G.stats.coinsEarned > G.bestCoins) recordCoins(G.stats.coinsEarned);
      if (i % 2 === 0 || G.coinFx.length < 3) Sound.sfx('coin');
      G.coinFx.splice(i,1);
    }
  }
  G.shake = Math.max(0, G.shake - dt*38);
  G.flash = Math.max(0, G.flash - dt*3.0);
  G.hurtFlash = Math.max(0, G.hurtFlash - dt*2.4);
  G.standShake = Math.max(0, G.standShake - dt*3.2);
  G.coinPop = Math.max(0, G.coinPop - dt*4);
  G.boostSpark = Math.max(0, G.boostSpark - dt*2);
}

let coinTargetCache = {x:0, y:0, ver:-1};
function getCoinTarget(){
  if (coinTargetCache.ver !== L.ver || coinTargetCache.x === 0){
    const r = el.chipCoins.getBoundingClientRect();
    coinTargetCache = {x: r.left + 20, y: r.top + r.height/2, ver: L.ver};
  }
  return coinTargetCache;
}

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
const HEART_PATH = 'M12 21s-7.5-4.6-9.6-9.1C.9 8.3 3 4.5 6.7 4.5c2 0 3.6 1.1 4.3 2.5.7-1.4 2.3-2.5 4.3-2.5 3.7 0 5.8 3.8 4.3 7.4C19.5 16.4 12 21 12 21z';
const hudCache = {wave:-1, coins:-1, hearts:-1, max:-1, cost:-1, free:-1, speed:-1, boostTxt:'', full:null, cant:null, boost:null};
let heartEls = [];

function buildHearts(){
  el.hearts.innerHTML = '';
  heartEls = [];
  for (let i=0;i<G.maxHearts;i++){
    const s = document.createElement('span');
    s.className = 'heart';
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + HEART_PATH + '"/></svg>';
    el.hearts.appendChild(s);
    heartEls.push(s);
  }
  el.hearts.classList.toggle('many', G.maxHearts > 5);
  hudCache.max = G.maxHearts;
  hudCache.hearts = -1;
}

function updateHud(){
  if (el.hud.classList.contains('hidden')) return;
  if (hudCache.wave !== G.wave){ hudCache.wave = G.wave; el.waveNum.textContent = G.wave; }
  if (hudCache.coins !== G.coins){ hudCache.coins = G.coins; el.coinNum.textContent = G.coins; }
  if (hudCache.max !== G.maxHearts) buildHearts();
  if (hudCache.hearts !== G.hearts){
    hudCache.hearts = G.hearts;
    for (let i=0;i<heartEls.length;i++){
      heartEls[i].classList.toggle('full', i < G.hearts);
    }
  }
  if (G.coinPop > 0.7 && !hudCache.bump){ hudCache.bump = true; el.chipCoins.classList.add('bump'); setTimeout(()=>{ el.chipCoins.classList.remove('bump'); hudCache.bump = false; }, 280); }
  // summon cost / state
  const empties = emptyCells().length;
  const free = G.freeSummons > 0;
  const full = empties === 0;
  const cant = full || (!free && G.coins < G.summonCost);
  if (hudCache.cost !== G.summonCost || hudCache.free !== G.freeSummons){
    hudCache.cost = G.summonCost; hudCache.free = G.freeSummons;
    el.summonCost.textContent = free ? tr('free') : G.summonCost;
    el.freeBadge.classList.toggle('hidden', !free);
    if (free) el.freeBadge.textContent = tr('freeBadge', {n:G.freeSummons});
  }
  if (hudCache.full !== full){
    hudCache.full = full;
    el.btnSummon.querySelector('.lbl').textContent = full ? tr('full') : tr('summon');
  }
  if (hudCache.cant !== cant){ hudCache.cant = cant; el.btnSummon.classList.toggle('cant', cant); }
  if (hudCache.speed !== G.speedMul){ hudCache.speed = G.speedMul; el.btnSpeed.classList.toggle('on', G.speedMul === 2); }
  // boost
  const bTxt = G.boost > 0 ? tr('boostSubActive', {s: Math.ceil(G.boost)}) : tr('boostSubReady');
  if (hudCache.boostTxt !== bTxt){ hudCache.boostTxt = bTxt; el.boostSub.textContent = bTxt; }
  const bOn = G.boost > 0;
  if (hudCache.boost !== bOn){ hudCache.boost = bOn; el.btnBoost.classList.toggle('active', bOn); }
}

// ---------------------------------------------------------------------------
// Title scene
// ---------------------------------------------------------------------------
function titleCounterTop(H){ return H*0.735; }

function spacedText(g, text, cx, y, size, spacing, fill, stroke, strokeW, weight){
  g.font = weight + ' ' + size.toFixed(1) + 'px ' + FONT;
  const chars = text.split('');
  let total = 0; const widths = [];
  for (const ch of chars){ const w = g.measureText(ch).width; widths.push(w); total += w + spacing; }
  total -= spacing;
  let x = cx - total/2;
  g.textAlign='left'; g.textBaseline='middle';
  for (let i=0;i<chars.length;i++){
    if (stroke && strokeW > 0){ g.lineWidth = strokeW; g.strokeStyle = stroke; g.lineJoin='round'; g.strokeText(chars[i], x, y + size*0.04); }
    g.fillStyle = fill; g.fillText(chars[i], x, y + size*0.04);
    x += widths[i] + spacing;
  }
  g.textAlign='center'; g.textBaseline='middle';
}

function drawWindow(g, x, y, w, h, detailed){
  g.save();
  g.fillStyle='#8B5A30'; rrPath(g, x-9, y-7, w+18, h+16, Math.min(w*0.45, 26)); g.fill();
  g.fillStyle='#B57B44'; rrPath(g, x-5, y-3, w+10, h+10, Math.min(w*0.42, 22)); g.fill();
  g.save(); rrPath(g, x, y+2, w, h-5, Math.min(w*0.4, 18)); g.clip();
  let sg = g.createLinearGradient(0,y,0,y+h); sg.addColorStop(0,'#B7E0F0'); sg.addColorStop(0.55,'#FFEFC9'); sg.addColorStop(1,'#FFD597');
  g.fillStyle=sg; g.fillRect(x,y,w,h);
  let sun = g.createRadialGradient(x+w*0.68, y+h*0.34, 4, x+w*0.68, y+h*0.34, w*0.55);
  sun.addColorStop(0,'rgba(255,250,222,.95)'); sun.addColorStop(0.4,'rgba(255,238,178,.55)'); sun.addColorStop(1,'rgba(255,238,178,0)');
  g.fillStyle=sun; g.fillRect(x,y,w,h);
  g.fillStyle='rgba(255,255,255,.82)';
  if (detailed){ cloud(g, x+w*0.25, y+h*0.2, w*0.10); cloud(g, x+w*0.66, y+h*0.5, w*0.085); cloud(g, x+w*0.2, y+h*0.64, w*0.07); }
  g.fillStyle='#8B5A30';
  g.fillRect(x+w/2-3, y, 6, h); g.fillRect(x, y+h*0.46-3, w, 6);
  g.fillStyle='rgba(255,255,255,.2)';
  g.beginPath(); g.moveTo(x+w*0.06, y+h); g.lineTo(x+w*0.30, y); g.lineTo(x+w*0.46, y); g.lineTo(x+w*0.22, y+h); g.closePath(); g.fill();
  g.restore();
  g.fillStyle='#8B5A30'; rrPath(g, x-12, y+h, w+24, 10, 4); g.fill();
  g.fillStyle='rgba(255,235,190,.35)'; rrPath(g, x-12, y+h, w+24, 3.5, 2); g.fill();
  g.restore();
}

function drawPendant(g, x, y, H, s){
  g.strokeStyle='#5B3418'; g.lineWidth=2.5;
  g.beginPath(); g.moveTo(x, 0); g.lineTo(x, y-14*s); g.stroke();
  g.fillStyle='#C97F3A'; g.beginPath(); g.moveTo(x-17*s, y+8*s); g.lineTo(x-6*s, y-15*s); g.lineTo(x+6*s, y-15*s); g.lineTo(x+17*s, y+8*s); g.closePath(); g.fill();
  g.strokeStyle='#5B3418'; g.lineWidth=2; g.stroke();
  g.fillStyle='#FFD66B'; g.beginPath(); g.ellipse(x, y+8*s, 8*s, 4.6*s, 0, 0, TAU); g.fill();
  g.save(); g.globalCompositeOperation='lighter';
  const lg = g.createRadialGradient(x, y+10*s, 2, x, y+10*s, 95*s);
  lg.addColorStop(0,'rgba(255,214,120,.45)'); lg.addColorStop(1,'rgba(255,214,120,0)');
  g.fillStyle=lg; g.beginPath(); g.arc(x, y+10*s, 95*s, 0, TAU); g.fill();
  g.restore();
}

function measureSpaced(g, text, size, spacing, weight){
  g.font = weight + ' ' + size.toFixed(1) + 'px ' + FONT;
  let total = 0;
  for (const ch of text) total += g.measureText(ch).width + spacing;
  return total - spacing;
}

function drawTitleBoard(g, W, H, compact){
  let bw = clamp(W*0.60, 292, 700);
  const cx = W/2;
  const top = compact ? H*0.07 : H*0.085;
  const bh = bw * (compact ? 0.44 : 0.34);
  // hanging ropes
  g.strokeStyle='#5B3418'; g.lineWidth=4;
  g.beginPath(); g.moveTo(cx-bw*0.33, 0); g.lineTo(cx-bw*0.35, top+12); g.moveTo(cx+bw*0.33, 0); g.lineTo(cx+bw*0.35, top+12); g.stroke();
  // board
  let bg = g.createLinearGradient(0, top, 0, top+bh);
  bg.addColorStop(0,'#8B5A30'); bg.addColorStop(0.5,'#6E411F'); bg.addColorStop(1,'#4E2C13');
  g.save();
  g.shadowColor='rgba(30,14,4,.5)'; g.shadowBlur=24; g.shadowOffsetY=10;
  rrPath(g, cx-bw/2, top, bw, bh, bh*0.22); g.fillStyle=bg; g.fill();
  g.restore();
  g.lineWidth=5; g.strokeStyle='#3E220D'; rrPath(g, cx-bw/2, top, bw, bh, bh*0.22); g.stroke();
  g.lineWidth=3; g.strokeStyle='rgba(255,214,120,.75)';
  rrPath(g, cx-bw/2+12, top+12, bw-24, bh-24, bh*0.18); g.stroke();
  g.lineWidth=1.2; g.strokeStyle='rgba(255,240,200,.35)';
  rrPath(g, cx-bw/2+17, top+17, bw-34, bh-34, bh*0.15); g.stroke();
  g.strokeStyle='rgba(30,14,4,.2)'; g.lineWidth=2;
  for (let i=0;i<5;i++){ const y = top + bh*(0.16+i*0.17); g.beginPath(); g.moveTo(cx-bw/2+22, y); g.bezierCurveTo(cx-bw*0.15, y+4, cx+bw*0.15, y-4, cx+bw/2-22, y); g.stroke(); }
  // cat ears sitting on the board's top edge
  for (const s of [-1,1]){
    const ex = cx + s*bw*0.335, ey = top + bh*0.085;
    g.fillStyle='#8B5A30'; g.strokeStyle='#3E220D'; g.lineWidth=4.5; g.lineJoin='round';
    g.beginPath(); g.moveTo(ex - s*bw*0.075, ey+10); g.lineTo(ex + s*bw*0.022, ey - bh*0.235); g.lineTo(ex + s*bw*0.085, ey+8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle='#F6B3B0';
    g.beginPath(); g.moveTo(ex - s*bw*0.036, ey+4); g.lineTo(ex + s*bw*0.016, ey - bh*0.125); g.lineTo(ex + s*bw*0.048, ey+3); g.closePath(); g.fill();
  }
  // text
  g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round';
  const cjkRe = /[\u3040-\u9fff\uac00-\ud7af]/;
  const t1 = tr('title1'), t2 = tr('title2');
  const sp1 = cjkRe.test(t1) ? 0.10 : 0.28;
  let s1 = bh*0.17;
  let w1 = measureSpaced(g, t1, s1, s1*sp1, 900);
  if (w1 > bw*0.52){ s1 *= bw*0.52 / w1; }
  spacedText(g, t1, cx, top + bh*0.28, s1, s1*sp1, '#FFD66B', '#3A1F0B', s1*0.22, 900);
  const sp2 = cjkRe.test(t2) ? 0.04 : 0.045;
  let s2 = Math.min(bh*0.40, bw*0.152);
  let w2 = measureSpaced(g, t2, s2, s2*sp2, 900);
  if (w2 > bw*0.80){ s2 *= bw*0.80 / w2; w2 = measureSpaced(g, t2, s2, s2*sp2, 900); }
  spacedText(g, t2, cx, top + bh*0.62, s2, s2*sp2, '#FFF6DC', '#3A1F0B', s2*0.14, 900);
  // paws on either side of the top line
  for (const s of [-1,1]){
    const px = cx + s*(bw*0.315), py = top + bh*0.28;
    g.fillStyle='rgba(255,214,120,.85)';
    g.beginPath(); g.ellipse(px, py+2, s1*0.26, s1*0.2, 0, 0, TAU); g.fill();
    for (const [ox,oy] of [[-0.26,-0.2],[0,-0.32],[0.26,-0.2]]) { g.beginPath(); g.arc(px+ox*s1, py+oy*s1, s1*0.12, 0, TAU); g.fill(); }
  }
  // tagline pill
  const tagY = top + bh + (compact ? H*0.036 : H*0.050);
  let ts = compact ? clamp(W*0.034, 10, 15) : clamp(W*0.0155, 12, 17);
  const tag = tr('tagline');
  g.font = '800 ' + ts + 'px ' + FONT;
  let tw = g.measureText(tag).width;
  if (tw + ts*2.4 > W - 14){ ts *= (W - 14) / (tw + ts*2.4); g.font = '800 ' + ts + 'px ' + FONT; tw = g.measureText(tag).width; }
  const pw = tw + ts*2.4, ph = ts*2.3;
  g.fillStyle = 'rgba(46,26,10,.78)';
  rrPath(g, cx-pw/2, tagY-ph/2, pw, ph, ph/2); g.fill();
  g.strokeStyle='rgba(255,214,120,.45)'; g.lineWidth=1.5; g.stroke();
  g.fillStyle = '#FFE9B8'; g.fillText(tag, cx, tagY+1);
}

function drawTitleBackdrop(g, W, H, compact){
  let wg = g.createLinearGradient(0,0,0,H);
  wg.addColorStop(0,'#FCEDD0'); wg.addColorStop(0.55,'#F6DDB2'); wg.addColorStop(1,'#EFCC96');
  g.fillStyle = wg; g.fillRect(0,0,W,H);
  g.save(); g.globalAlpha=0.05; g.fillStyle='#8a5a2a';
  for(let i=0;i<30;i++){ const x=hash(i*3.1)*W, y=hash(i*7.7)*H*0.7, r=14+hash(i*1.3)*40; g.beginPath(); g.ellipse(x,y,r,r*0.6,0,0,TAU); g.fill(); }
  g.restore();

  // wainscot (behind counter)
  const wt = H*0.60;
  let wg2 = g.createLinearGradient(0,wt,0,H); wg2.addColorStop(0,'#B47C4B'); wg2.addColorStop(1,'#8F5C35');
  g.fillStyle=wg2; g.fillRect(0,wt,W,H-wt);
  g.fillStyle='#D9A56F'; g.fillRect(0,wt-5,W,6);
  g.strokeStyle='rgba(70,36,14,.22)'; g.lineWidth=2;
  for(let x=W*0.02; x<W; x+=Math.max(48,W*0.055)){ g.beginPath(); g.moveTo(x,wt+10); g.lineTo(x,H); g.stroke(); }

  // windows
  const winW = compact ? W*0.54 : Math.min(W*0.24, H*0.46);
  const winH = compact ? Math.min(H*0.36, winW*1.55) : Math.min(H*0.50, winW*1.5);
  const wx = compact ? W*0.735 - winW/2 : W*0.795 - winW/2;
  const wy = compact ? H*0.185 : H*0.085;
  drawWindow(g, wx, wy, winW, winH, true);
  if (!compact){
    drawWindow(g, W*0.075, H*0.12, Math.min(W*0.115, H*0.24), Math.min(H*0.32, W*0.17), false);
    // wooden shelf with treats on the left
    const sx = W*0.03, sy = H*0.56, sw = W*0.23;
    g.fillStyle='#7B4A24'; rrPath(g, sx, sy, sw, 9, 4); g.fill();
    const cx0 = sx + sw*0.22, domeR = H*0.075;
    g.fillStyle='#F3B8C2'; rrPath(g, cx0-domeR*0.72, sy-8-H*0.038, domeR*1.44, H*0.038, 5); g.fill();
    g.fillStyle='rgba(210,235,245,.3)'; g.beginPath(); g.arc(cx0, sy-6, domeR, Math.PI, TAU); g.closePath(); g.fill();
    g.strokeStyle='rgba(110,70,36,.45)'; g.lineWidth=2; g.beginPath(); g.arc(cx0, sy-6, domeR, Math.PI, TAU); g.stroke();
    const jx = sx + sw*0.56, jw = H*0.05, jh = H*0.085;
    g.fillStyle='rgba(190,225,235,.55)'; rrPath(g, jx-jw/2, sy-jh, jw, jh, 5); g.fill();
    g.fillStyle='#C98A4B'; rrPath(g, jx-jw/2-2, sy-jh-5, jw+4, 7, 3); g.fill();
    const px = sx + sw*0.85;
    g.fillStyle='#C9743E'; g.beginPath(); g.moveTo(px-H*0.028, sy-H*0.05); g.lineTo(px+H*0.028, sy-H*0.05); g.lineTo(px+H*0.02, sy); g.lineTo(px-H*0.02, sy); g.closePath(); g.fill();
    g.fillStyle='#7DB07C';
    for (const [a,l] of [[-0.9,0.06],[-0.45,0.08],[0,0.09],[0.45,0.08],[0.9,0.06]]){ g.save(); g.translate(px, sy-H*0.056); g.rotate(a); g.beginPath(); g.ellipse(0, -l*H*0.85, H*0.016, l*H, 0, 0, TAU); g.fill(); g.restore(); }
  }

  // sun rays
  g.save(); g.globalCompositeOperation='lighter';
  const rayTo = (fx, tx, alpha)=>{
    const rg = g.createLinearGradient(wx+winW*fx, wy+winH*0.2, tx, H*0.8);
    rg.addColorStop(0,'rgba(255,228,158,'+alpha+')'); rg.addColorStop(1,'rgba(255,228,158,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.moveTo(wx+winW*(fx-0.08), wy+winH*0.15); g.lineTo(wx+winW*(fx+0.16), wy+winH*0.15);
    g.lineTo(tx+winW*0.5, H*0.8); g.lineTo(tx-winW*0.35, H*0.8); g.closePath(); g.fill();
  };
  rayTo(0.25, -W*0.12, 0.20);
  rayTo(0.55, W*0.10, 0.14);
  rayTo(0.85, W*0.32, 0.10);
  g.restore();

  // pendant lamps
  const lampXs = compact ? [W*0.13, W*0.87] : [W*0.30, W*0.50, W*0.70];
  for (const lx of lampXs) drawPendant(g, lx, H*(compact ? 0.215 : 0.165), H, compact ? 0.8 : 1);

  // title board
  drawTitleBoard(g, W, H, compact);

  // vignette
  let vg = g.createRadialGradient(W/2,H*0.45,Math.min(W,H)*0.32, W/2,H*0.5,Math.max(W,H)*0.8);
  vg.addColorStop(0,'rgba(50,25,8,0)'); vg.addColorStop(1,'rgba(45,22,8,.34)');
  g.fillStyle=vg; g.fillRect(0,0,W,H);
}

function buildTitleCache(){
  if (L.W < 2) return;
  const key = L.W+'x'+L.H+'@'+dpr+'@'+I18N.lang;
  if (titleCache && titleKey === key) return;
  titleKey = key;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(L.W*dpr)); c.height = Math.max(1, Math.round(L.H*dpr));
  const g = c.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  drawTitleBackdrop(g, L.W, L.H, L.compact);
  titleCache = c;
}

function heroList(W, H){
  const ct = titleCounterTop(H);
  if (L.compact){
    const s = Math.min(W*0.36, H*0.20);
    return [
      {tier:2, x: W*0.185, y: ct - s*0.22, size: s*0.86, ph: 1.2},
      {tier:6, x: W*0.50,  y: ct - s*0.30, size: s*1.02, ph: 3.4},
      {tier:4, x: W*0.815, y: ct - s*0.22, size: s*0.86, ph: 5.1}
    ];
  }
  const s = Math.min(W*0.155, H*0.34);
  return [
    {tier:2, x: W*0.175, y: ct - s*0.22, size: s*0.86, ph: 1.1},
    {tier:4, x: W*0.365, y: ct - s*0.25, size: s*0.94, ph: 2.6},
    {tier:5, x: W*0.56,  y: ct - s*0.26, size: s*0.98, ph: 4.2},
    {tier:6, x: W*0.78,  y: ct - s*0.30, size: s*1.06, ph: 5.7}
  ];
}

function drawCounterFront(topY){
  const W = L.W, H = L.H;
  let rim = ctx.createLinearGradient(0, topY-12, 0, topY+14);
  rim.addColorStop(0,'rgba(255,225,170,.55)'); rim.addColorStop(1,'rgba(255,225,170,0)');
  ctx.fillStyle = rim; ctx.fillRect(0, topY-12, W, 26);
  let g = ctx.createLinearGradient(0, topY, 0, H);
  g.addColorStop(0,'#C08A55'); g.addColorStop(0.08,'#A56E3C'); g.addColorStop(0.6,'#84532B'); g.addColorStop(1,'#5E3A1D');
  ctx.fillStyle = g; ctx.fillRect(0, topY, W, H-topY);
  ctx.fillStyle = '#E2B382'; ctx.fillRect(0, topY, W, 5);
  ctx.fillStyle = 'rgba(60,30,10,.35)'; ctx.fillRect(0, topY+5, W, 3);
  const panels = Math.max(3, Math.round(W/300));
  for (let i=0;i<panels;i++){
    const x0 = W*i/panels, pw = W/panels;
    ctx.strokeStyle='rgba(255,220,170,.16)'; ctx.lineWidth=2;
    rrPath(ctx, x0+pw*0.07, topY+(H-topY)*0.18, pw*0.86, (H-topY)*0.60, 10); ctx.stroke();
    ctx.strokeStyle='rgba(40,20,8,.24)';
    rrPath(ctx, x0+pw*0.07+2, topY+(H-topY)*0.18+2, pw*0.86, (H-topY)*0.60, 10); ctx.stroke();
  }
  ctx.strokeStyle='rgba(60,30,10,.16)'; ctx.lineWidth=1.6;
  for(let i=0;i<8;i++){ const y = topY + (H-topY)*(0.12+i*0.10) + hash(i)*8; ctx.beginPath(); ctx.moveTo(0,y); ctx.bezierCurveTo(W*0.3, y+5, W*0.6, y-5, W, y); ctx.stroke(); }
  let bs = ctx.createLinearGradient(0, H-64, 0, H);
  bs.addColorStop(0,'rgba(20,10,4,0)'); bs.addColorStop(1,'rgba(20,10,4,.52)');
  ctx.fillStyle = bs; ctx.fillRect(0, H-64, W, 64);
}

function renderTitle(t){
  const W = L.W, H = L.H;
  if (titleCache) ctx.drawImage(titleCache, 0, 0, W, H);
  else { ctx.fillStyle = '#F7DFB6'; ctx.fillRect(0,0,W,H); }
  const ct = titleCounterTop(H);
  // hero characters peeking over the counter
  for (const h of heroList(W, H)){
    const bob = Math.sin(t*1.8 + h.ph) * H*0.007;
    ctx.save();
    ctx.translate(h.x, h.y + bob);
    ctx.scale(h.size/100, h.size/100);
    drawCat(ctx, h.tier, t, {phase: h.ph});
    ctx.restore();
  }
  // counter front hides their lower half
  drawCounterFront(ct);
  // floating sparkles & hearts
  for (let i=0;i<10;i++){
    const seed = i*37.7;
    const fx = W*(0.05 + 0.9*hash(seed));
    const sp = 14 + hash(seed+1)*16;
    const fy = ct - ((t*sp + hash(seed+2)*H*0.62) % (H*0.60)) - H*0.03;
    const al = Math.max(0, 0.35 + 0.45*Math.sin(t*2 + i));
    if (i%2===0) drawSparkle(ctx, fx + Math.sin(t*0.8+i)*18, fy, 5+3*hash(seed+3), '#FFF0B0', al);
    else { ctx.save(); ctx.globalAlpha = al*0.8; ctx.fillStyle = '#FFB3B8'; heartPath(ctx, fx + Math.sin(t*0.9+i)*16, fy, 5); ctx.fill(); ctx.restore(); }
  }
  // gentle bottom shade
  const vg = ctx.createLinearGradient(0, H*0.78, 0, H);
  vg.addColorStop(0,'rgba(20,10,4,0)'); vg.addColorStop(1,'rgba(20,10,4,.38)');
  ctx.fillStyle = vg; ctx.fillRect(0, H*0.78, W, H*0.22);
}

// ---------------------------------------------------------------------------
// In-game rendering
// ---------------------------------------------------------------------------
function drawHudBar(){
  const W = L.W, H = L.topH;
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#4a2a12'); g.addColorStop(0.6,'#3a2110'); g.addColorStop(1,'#2b180b');
  ctx.fillStyle = g; ctx.fillRect(-40, -40, W+80, H+40);
  ctx.strokeStyle='rgba(255,220,170,.06)'; ctx.lineWidth=1.5;
  for(let i=0;i<5;i++){ const y = 6 + i*(H-12)/4; ctx.beginPath(); ctx.moveTo(0,y); ctx.bezierCurveTo(W*0.3, y+3, W*0.6, y-3, W, y); ctx.stroke(); }
  ctx.fillStyle='rgba(255,214,120,.5)'; ctx.fillRect(0, H-2, W, 2);
  ctx.fillStyle='rgba(0,0,0,.35)'; ctx.fillRect(0, H, W, 6);
}

function drawHintPanel(t){
  const h = L.hint;
  if (!h.show) return;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.45)'; ctx.shadowBlur=18; ctx.shadowOffsetY=6;
  const bg = ctx.createLinearGradient(0, h.y, 0, h.y+h.h);
  bg.addColorStop(0,'#FFF7E2'); bg.addColorStop(1,'#F3D9A8');
  rrPath(ctx, h.x, h.y, h.w, h.h, 20); ctx.fillStyle = bg; ctx.fill();
  ctx.restore();
  ctx.lineWidth=3; ctx.strokeStyle='#8A5A2A'; rrPath(ctx, h.x, h.y, h.w, h.h, 20); ctx.stroke();
  ctx.lineWidth=1.5; ctx.strokeStyle='rgba(255,255,255,.7)'; rrPath(ctx, h.x+5, h.y+5, h.w-10, h.h-10, 16); ctx.stroke();
  // heading
  ctx.fillStyle='#8A5A2A'; ctx.font='900 ' + Math.round(h.w*0.085) + 'px ' + FONT; ctx.textAlign='center'; ctx.textBaseline='middle';
  spacedText(ctx, tr('evolution'), h.x + h.w/2, h.y + h.h*0.075, h.w*0.095, h.w*0.028, '#7B4A24', null, 0, 900);
  // divider
  ctx.strokeStyle='rgba(138,90,42,.35)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(h.x + h.w*0.1, h.y + h.h*0.135); ctx.lineTo(h.x + h.w*0.9, h.y + h.h*0.135); ctx.stroke();
  // 6 tiers
  const listTop = h.y + h.h*0.16, listH = h.h*0.66;
  const rowH = listH/6;
  for (let i=0;i<6;i++){
    const cy = listTop + rowH*(i + 0.5);
    const sc = Math.min(rowH*0.86/100, h.w*0.115/100) * 1.0;
    ctx.save();
    ctx.translate(h.x + h.w*0.17, cy + rowH*0.05);
    ctx.scale(sc, sc);
    drawCat(ctx, i+1, t, {phase: i*1.7 + 0.5});
    ctx.restore();
    // arrow
    if (i < 5){ ctx.fillStyle='rgba(138,90,42,.35)'; ctx.font='900 ' + Math.round(rowH*0.36) + 'px ' + FONT; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('›', h.x + h.w*0.30, cy + rowH*0.42); }
    // label
    ctx.textAlign='left'; ctx.textBaseline='middle';
    ctx.fillStyle='#C9831F'; ctx.font='900 ' + Math.round(h.w*0.068) + 'px ' + FONT;
    ctx.fillText('Lv.' + (i+1), h.x + h.w*0.345, cy - rowH*0.12);
    const cname = tr('cat' + (i+1));
    let cfs = Math.round(h.w*0.056);
    ctx.font='800 ' + cfs + 'px ' + FONT;
    const availW = h.w*0.635;
    let cw2 = ctx.measureText(cname).width;
    if (cw2 > availW){ cfs = Math.max(7, Math.floor(cfs * availW / cw2)); ctx.font='800 ' + cfs + 'px ' + FONT; }
    ctx.fillStyle='#5C3D26';
    ctx.fillText(cname, h.x + h.w*0.345, cy + rowH*0.16);
  }
  // bottom tip
  const tipY = h.y + h.h*0.915;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  const fitTip = (txt, fs, y) => {
    ctx.font='900 ' + Math.round(fs) + 'px ' + FONT;
    let w = ctx.measureText(txt).width;
    const maxW = h.w*0.90;
    if (w > maxW){ fs = fs * maxW / w; ctx.font='900 ' + Math.round(fs) + 'px ' + FONT; }
    ctx.fillText(txt, h.x + h.w/2, y);
  };
  ctx.fillStyle='#7B4A24';
  fitTip(tr('hintDrag1'), h.w*0.058, tipY - h.w*0.035);
  ctx.fillStyle='#C0562B';
  fitTip(tr('hintDrag2'), h.w*0.058, tipY + h.w*0.038);
}

function drawEnemyHp(c, e, x, topY){
  const sc = enemyScale(e);
  const w = (e.boss ? 110 : 54) * clamp(sc*1.15, 0.62, 1.12);
  const h = e.boss ? 10 : 7;
  const bx = x - w/2, by = topY - h - 8;
  c.fillStyle = 'rgba(30,15,6,.72)';
  rrPath(c, bx-2.5, by-2.5, w+5, h+5, (h+5)/2); c.fill();
  c.strokeStyle = 'rgba(255,220,150,.55)'; c.lineWidth = 1.3; c.stroke();
  const ratio = clamp(e.hp / e.maxHp, 0, 1);
  const col = ratio > 0.55 ? '#7FD37F' : ratio > 0.28 ? '#F6B93B' : '#E2574C';
  c.fillStyle = col;
  rrPath(c, bx, by, Math.max(h, w*ratio), h, h/2); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)';
  rrPath(c, bx+1.5, by+1.2, Math.max(2, w*ratio-3), h*0.34, h*0.2); c.fill();
}

const silCache = {};
function getSilhouette(type){
  if (silCache[type]) return silCache[type];
  const size = 256;
  const cv = document.createElement('canvas'); cv.width = size; cv.height = size;
  const c = cv.getContext('2d');
  c.translate(size/2, size/2 + 6); c.scale(2,2);
  drawEnemySprite(c, type, 0, {phase: 0});
  c.setTransform(1,0,0,1,0,0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = '#FFFFFF';
  c.fillRect(0,0,size,size);
  silCache[type] = cv;
  return cv;
}

function drawEnemy(c, e, t){
  const sc = enemyScale(e);
  const x = exOf(e), y = L.track.y;
  const hop = Math.abs(Math.sin(e.anim * (e.type==='squirrel'?11 : e.type==='sparrow'?8.5 : e.type==='mouse'?7.4 : 4.2) + e.phase));
  c.fillStyle = 'rgba(40,20,8,.28)';
  c.beginPath(); c.ellipse(x, y + 3, (e.boss ? 40 : 28) * sc * (1 - hop*0.10), 8*sc, 0, 0, TAU); c.fill();
  c.save();
  c.translate(x, y - 41*sc);
  c.scale(sc, sc);
  drawEnemySprite(c, e.type, e.anim, {phase: e.phase});
  if (e.flash > 0.05){
    c.globalAlpha = Math.min(0.70, e.flash);
    c.drawImage(getSilhouette(e.type), -64, -67, 128, 128);
    c.globalAlpha = 1;
  }
  if (e.slowT > 0){
    c.fillStyle = 'rgba(140,215,245,.24)';
    c.beginPath(); c.ellipse(0, 0, 38, 40, 0, 0, TAU); c.fill();
  }
  c.restore();
  // hp bar
  const topY = y - 41*sc - (e.boss ? 56 : 60)*sc;
  drawEnemyHp(c, e, x, topY);
  // slow snowflake marker
  if (e.slowT > 0){
    drawSparkle(c, x + 30*sc, topY + 8, 6, '#BFE9F0', 0.9);
  }
}

function drawProjectile(c, p){
  c.save();
  c.translate(p.x, p.y);
  const ang = Math.atan2(p.vy, p.vx);
  if (p.kind === 'milk'){
    c.fillStyle = 'rgba(255,245,220,.35)'; c.beginPath(); c.arc(0,0,p.r*1.9,0,TAU); c.fill();
    c.fillStyle = '#FFF7E4'; c.strokeStyle = OUT; c.lineWidth = 2;
    c.beginPath(); c.arc(0,0,p.r,0,TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(-p.r*0.3,-p.r*0.35,p.r*0.36,0,TAU); c.fill();
  } else if (p.kind === 'heart'){
    c.rotate(ang + Math.PI/2);
    c.save(); c.globalAlpha = 0.45; c.fillStyle = '#FFB3B8'; heartPath(c, 0, 0, p.r*1.55); c.fill(); c.restore();
    c.fillStyle = p.crit ? '#FFD66B' : '#F2564E'; c.strokeStyle = OUT; c.lineWidth = 2.2;
    heartPath(c, 0, 0, p.r*1.2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(-p.r*0.36,-p.r*0.42, p.r*0.28, 0, TAU); c.fill();
  } else if (p.kind === 'croissant'){
    c.fillStyle = 'rgba(255,220,140,.25)'; c.beginPath(); c.arc(0,0,p.r*1.8,0,TAU); c.fill();
    c.rotate(p.spin * 0.5);
    drawCroissant(c, 0, 4, p.r/21, 0);
  } else if (p.kind === 'cream'){
    c.fillStyle = 'rgba(190,240,250,.32)'; c.beginPath(); c.arc(0,0,p.r*1.9,0,TAU); c.fill();
    c.fillStyle = '#FFFDF6'; c.strokeStyle = '#4FA79C'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(0,0,p.r,0,TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(0,0,p.r*0.62, p.spin, p.spin+4.4); c.lineWidth = 2.2; c.stroke();
    c.fillStyle = '#4FA79C'; c.beginPath(); c.arc(0,0,p.r*0.24,0,TAU); c.fill();
  } else { // golden bolt
    c.rotate(ang);
    const gr = c.createRadialGradient(0,0,2, 0,0,p.r*2.4);
    gr.addColorStop(0,'rgba(255,235,150,.85)'); gr.addColorStop(1,'rgba(255,200,80,0)');
    c.fillStyle = gr; c.beginPath(); c.arc(0,0,p.r*2.4,0,TAU); c.fill();
    c.fillStyle = '#FFF7D6';
    c.beginPath(); c.ellipse(0,0, p.r*1.9, p.r*0.72, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFD05A';
    c.beginPath(); c.ellipse(-p.r*0.2,0, p.r*1.3, p.r*0.44, 0, 0, TAU); c.fill();
    fillStar(c, -p.r*1.6, 0, p.r*0.85, 4, '#FFF3B0', p.spin);
  }
  c.restore();
}

function drawBanner(c){
  const b = G.banner;
  if (!b) return;
  const p = b.t / b.dur;
  const alpha = p < 0.15 ? p/0.15 : (p > 0.78 ? Math.max(0, (1-p)/0.22) : 1);
  const pop = p < 0.25 ? easeOutBack(p/0.25) : 1;
  const cx = L.battle.x + L.battle.w/2, cy = L.battle.y + L.battle.h*0.32;
  const size = clamp(L.battle.w*0.055, 30, 64) * pop;
  const boss = b.kind === 'boss';
  const bText = boss ? tr('bannerBoss') : tr('bannerWave', {n: b.wave});
  const bSub = boss ? tr('bannerBossSub') : '';
  c.save();
  c.globalAlpha = alpha;
  c.translate(cx, cy);
  const bw = Math.max(size*4.2, 210, c.measureText ? 0 : 0);
  c.save(); c.scale(Math.min(1, Math.max(0.4, pop)), 1);
  c.fillStyle = boss ? 'rgba(120,26,18,.85)' : 'rgba(48,26,10,.80)';
  rrPath(c, -bw/2, -size*0.68, bw, size*1.36, size*0.5); c.fill();
  c.strokeStyle = boss ? '#FFD66B' : 'rgba(255,214,120,.75)'; c.lineWidth = 3; c.stroke();
  c.restore();
  c.font = '900 ' + size.toFixed(1) + 'px ' + FONT;
  c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round';
  c.lineWidth = size*0.16; c.strokeStyle = boss ? '#5A1008' : '#3A1F0B';
  c.strokeText(bText, 0, 2);
  const tg = c.createLinearGradient(0,-size*0.6,0,size*0.6);
  if (boss){ tg.addColorStop(0,'#FFE9A8'); tg.addColorStop(0.5,'#FFB35A'); tg.addColorStop(1,'#F27B3A'); }
  else { tg.addColorStop(0,'#FFF7DC'); tg.addColorStop(0.55,'#FFE187'); tg.addColorStop(1,'#F2B93C'); }
  c.fillStyle = tg; c.fillText(bText, 0, 2);
  if (bSub){
    c.font = '900 ' + (size*0.27).toFixed(1) + 'px ' + FONT;
    c.lineWidth = size*0.07; c.strokeStyle = '#3A1F0B';
    c.strokeText(bSub, 0, size*0.88); c.fillStyle = '#FFE9B8'; c.fillText(bSub, 0, size*0.88);
  }
  c.restore();
}

function drawParticles(c){
  for (const p of G.parts){
    const k = p.age / p.life;
    c.save();
    if (p.kind === 'confetti'){
      /* confetti is painted on the top #fx layer (renderFx) so it shows above overlays */
    } else if (p.kind === 'ring'){
      const r = lerp(p.r0, p.r1, easeOutCubic(k));
      c.globalAlpha = (1-k) * 0.9;
      c.strokeStyle = p.color; c.lineWidth = Math.max(0.5, (p.lw||3) * (1-k*0.6));
      c.beginPath(); c.arc(p.x, p.y, Math.max(0.5, r), 0, TAU); c.stroke();
    } else if (p.kind === 'rays'){
      const r0 = p.r1*0.22, r1 = lerp(p.r1*0.35, p.r1, easeOutCubic(k));
      c.globalAlpha = (1-k)*0.9;
      c.strokeStyle = '#FFE9A8'; c.lineWidth = Math.max(1, 5*(1-k)); c.lineCap = 'round';
      for (let i=0;i<p.n;i++){
        const a = i*TAU/p.n + k*0.6;
        c.beginPath(); c.moveTo(p.x + Math.cos(a)*r0, p.y + Math.sin(a)*r0); c.lineTo(p.x + Math.cos(a)*r1, p.y + Math.sin(a)*r1); c.stroke();
      }
    } else if (p.kind === 'spark'){
      c.globalAlpha = 1-k;
      c.fillStyle = p.color;
      starPath(c, p.x, p.y, Math.max(0.5, p.size*(1-k*0.5)), 4, p.x*0.02);
      c.fill();
    } else if (p.kind === 'star'){
      c.globalAlpha = 1-k;
      c.fillStyle = p.color;
      starPath(c, p.x, p.y, Math.max(0.5, p.size*(1-k*0.6)), 4, p.age*4);
      c.fill();
    } else if (p.kind === 'heart'){
      c.globalAlpha = (1-k)*0.95;
      c.fillStyle = p.color;
      heartPath(c, p.x, p.y, p.size); c.fill();
    } else {
      c.globalAlpha = 1-k;
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, Math.max(0.5, p.size*(1-k*0.5)), 0, TAU); c.fill();
    }
    c.restore();
  }
  for (const f of G.floats){
    const k = f.age / f.life;
    const pop = k < 0.16 ? easeOutBack(k/0.16) : 1;
    c.save();
    c.globalAlpha = k > 0.65 ? Math.max(0, (1-k)/0.35) : 1;
    c.translate(f.x, f.y);
    c.scale(pop, pop);
    const size = f.gold ? 25 : f.crit ? 22 : 16;
    c.font = '900 ' + size + 'px ' + FONT;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = Math.max(3.5, size*0.28);
    c.strokeStyle = f.hurt ? '#5A1008' : 'rgba(55,28,8,.92)';
    c.strokeText(f.text, 0, 0);
    c.fillStyle = f.hurt ? '#FF9B8E' : ((f.gold || f.crit) ? '#FFE187' : '#FFF7E4');
    c.fillText(f.text, 0, 0);
    c.restore();
  }
  // flying coins to the HUD counter
  const ct = getCoinTarget();
  for (const cf of G.coinFx){
    if (cf.t < 0) continue;
    const u = clamp(cf.t, 0, 1);
    const uu = u < 0.5 ? 2*u*u : 1 - Math.pow(-2*u + 2, 2)/2;
    const mx = (cf.x + ct.x)/2, my = Math.min(cf.y, ct.y) - 110;
    const a = (1-uu)*(1-uu), b = 2*(1-uu)*uu, cc2 = uu*uu;
    const x = a*cf.x + b*mx + cc2*ct.x;
    const y = a*cf.y + b*my + cc2*ct.y;
    const spin = Math.cos(cf.t*16 + cf.spin);
    const r = 11 * (1 - u*0.15);
    c.save(); c.translate(x,y); c.scale(Math.max(0.28, Math.abs(spin)), 1);
    c.fillStyle = '#F6B93B'; c.strokeStyle = '#8F530E'; c.lineWidth = 2;
    c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); c.stroke();
    c.fillStyle = '#FFE187'; c.beginPath(); c.arc(0,0,r*0.68,0,TAU); c.fill();
    fillStar(c, 0, 0, r*0.5, 5, '#C97F12', 0);
    c.restore();
  }
}

function drawCatCell(cat, idx, t, extra, gx, gy, ghost){
  const t0 = L.tray;
  const c0 = cellCenter(idx);
  const px = gx == null ? c0.x : gx, py = gy == null ? c0.y : gy;
  const base = Math.min(t0.cw, t0.ch) * 0.90 / 100 * (CAT[cat.tier] ? CAT[cat.tier].scale : 1);
  const pop = cat.pop > 0 ? easeOutBack(clamp(1 - cat.pop, 0.001, 1)) : 1;
  const sc = base * extra * (ghost ? 1 : pop);
  ctx.save();
  if (ghost){ ctx.shadowColor='rgba(0,0,0,.45)'; ctx.shadowBlur=18; ctx.shadowOffsetY=14; }
  ctx.fillStyle = ghost ? 'rgba(30,15,6,.26)' : 'rgba(30,15,6,.34)';
  ctx.beginPath(); ctx.ellipse(px, py + t0.ch*0.34, t0.cw*0.31*(ghost?1.08:pop), t0.ch*0.082, 0, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(px, py + (ghost ? 0 : -t0.ch*0.02));
  if (ghost) ctx.rotate(Math.sin(t*9)*0.05);
  ctx.scale(sc, sc);
  drawCat(ctx, cat.tier, t, {phase: cat.phase, fire: cat.fire});
  ctx.restore();
}

function drawBattle(t){
  const b = L.battle;
  // cached café scene
  if (sceneCache) ctx.drawImage(sceneCache, b.x, b.y, b.w, b.h);
  else { ctx.fillStyle='#F7DFB6'; ctx.fillRect(b.x, b.y, b.w, b.h); }
  // soft scrubbing light over floor
  // pastry stand
  drawPastryStand(ctx, L.stand.x, L.stand.y - 41*(L.stand.w/78), L.stand.w, t, G.standShake);
  // enemies (boss drawn on top)
  const list = G.enemies.slice().sort((a,b2)=> (a.boss?1:0)-(b2.boss?1:0) || b2.pos - a.pos);
  for (const e of list) drawEnemy(ctx, e, t);
  // projectiles
  for (const p of G.proj) drawProjectile(ctx, p);
  // banner
  drawBanner(ctx);
  // bottom blend into board area
  const bb = ctx.createLinearGradient(0, b.y+b.h-22, 0, b.y+b.h+2);
  bb.addColorStop(0,'rgba(20,10,4,0)'); bb.addColorStop(1,'rgba(20,10,4,.45)');
  ctx.fillStyle = bb; ctx.fillRect(0, b.y+b.h-22, L.W, 24);
}

function drawBoardArea(t){
  const b = L.board;
  const g = ctx.createLinearGradient(0, b.y, 0, b.y+b.h);
  g.addColorStop(0,'#3d2412'); g.addColorStop(0.5,'#33200f'); g.addColorStop(1,'#281708');
  ctx.fillStyle = g; ctx.fillRect(-40, b.y, L.W+80, b.h + 40);
  const cc = {x: L.tray.x + L.tray.w/2, y: L.tray.y + L.tray.h/2};
  const rg = ctx.createRadialGradient(cc.x, cc.y, 10, cc.x, cc.y, Math.max(L.tray.w, 500)*0.72);
  rg.addColorStop(0,'rgba(255,200,110,.16)'); rg.addColorStop(1,'rgba(255,200,110,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, b.y, b.w, b.h);
  const ts = ctx.createLinearGradient(0,b.y,0,b.y+26); ts.addColorStop(0,'rgba(0,0,0,.45)'); ts.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle = ts; ctx.fillRect(0,b.y,L.W,26);

  if (L.hint.show) drawHintPanel(t);

  if (trayCache){
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.drawImage(trayCache.canvas, L.tray.x - L.tray.framePad, L.tray.y - L.tray.framePad, trayCache.w, trayCache.h);
    ctx.restore();
  }

  const drag = G.drag;
  const hints = (G.mode === 'play') ? mergeableSet() : new Set();
  const pulse = 0.5 + 0.5*Math.sin(t*4.2);
  for (const i of hints){
    const r = cellRect(i);
    const rad = Math.min(r.w, r.h)*0.20;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,214,110,' + (0.16 + 0.20*pulse).toFixed(3) + ')';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = 'rgba(255,200,90,.75)'; ctx.shadowBlur = 5 + 5*pulse;
    rrPath(ctx, r.x+2, r.y+2, r.w-4, r.h-4, Math.max(4, rad-2)); ctx.stroke();
    ctx.restore();
  }
  if (G.sel >= 0){
    const r = cellRect(G.sel); const rad = Math.min(r.w,r.h)*0.2;
    ctx.save(); ctx.strokeStyle = '#FFF3B0'; ctx.lineWidth = 3.5; ctx.shadowColor='#FFD66B'; ctx.shadowBlur = 16;
    rrPath(ctx, r.x+2, r.y+2, r.w-4, r.h-4, Math.max(4, rad-2)); ctx.stroke(); ctx.restore();
  }
  let targetIdx = -1;
  if (drag && drag.moved) targetIdx = cellAt(drag.x, drag.y);
  if (targetIdx >= 0){
    const r = cellRect(targetIdx); const rad = Math.min(r.w,r.h)*0.2;
    const src = G.cats[drag.from]; const dst = G.cats[targetIdx];
    let col = 'rgba(255,243,220,.7)', fill = 'rgba(255,243,220,.10)';
    if (dst && src){
      if (dst.tier === src.tier && src.tier < 6){ col = '#FFE187'; fill = 'rgba(255,214,100,.24)'; }
      else if (dst.tier !== src.tier){ col = 'rgba(255,255,255,.5)'; fill = 'rgba(255,255,255,.07)'; }
    } else if (dst){ col = 'rgba(240,120,110,.7)'; fill = 'rgba(240,120,110,.10)'; }
    ctx.save(); ctx.fillStyle = fill; rrPath(ctx, r.x+2, r.y+2, r.w-4, r.h-4, Math.max(4, rad-2)); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.stroke(); ctx.restore();
    if (src && dst && dst.tier === src.tier && src.tier < 6){
      ctx.save(); ctx.font = '900 ' + Math.max(14, Math.round(L.tray.cw*0.19)) + 'px ' + FONT;
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
      ctx.lineWidth = 5; ctx.strokeStyle = '#5A3410';
      const ty = r.y - 3;
      const mTxt = tr('merge');
      ctx.strokeText(mTxt, r.x + r.w/2, ty); ctx.fillStyle = '#FFE187'; ctx.fillText(mTxt, r.x + r.w/2, ty);
      ctx.restore();
    }
  }
  // cats
  for (let i=0;i<CELLS;i++){
    const cat = G.cats[i];
    if (!cat) continue;
    if (drag && drag.moved && drag.from === i) continue;
    drawCatCell(cat, i, t, 1);
  }
  // dragged ghost
  if (drag && drag.moved && G.cats[drag.from]){
    drawCatCell(G.cats[drag.from], drag.from, t, 1.12, drag.x, drag.y - L.tray.ch*0.12, true);
  }
  drawGuide(t);
}

// ---------------------------------------------------------------------------
// Beginner guide (first 3 seconds): dotted path + pointing hand between the
// first mergeable pair. Disappears forever after the first successful merge.
// ---------------------------------------------------------------------------
function guidePair(){
  const first = {};
  for (let i=0;i<CELLS;i++){
    const c = G.cats[i];
    if (!c || c.tier >= 6) continue;
    if (first[c.tier] != null) return [first[c.tier], i];
    first[c.tier] = i;
  }
  return null;
}

function drawHand(x, y, s){
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.28 + Math.sin(performance.now()/240)*0.08);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = '#FFE9C8'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.6;
  rrPath(ctx, -7, -27, 14, 31, 7); ctx.fill(); ctx.stroke();
  rrPath(ctx, -13, -2, 27, 24, 10); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(-13, 8); ctx.rotate(-0.5);
  rrPath(ctx, -6, -4, 12, 16, 6); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(85,48,26,.45)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(8, 8); ctx.moveTo(0, 14); ctx.lineTo(8, 14); ctx.stroke();
  ctx.fillStyle = '#F08A7E'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.4;
  rrPath(ctx, -12, 22, 25, 8, 4); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawGuide(t){
  if (!G.guide.active || G.mode !== 'play' || G.paused) return;
  const pair = guidePair();
  if (!pair) return;
  const p0 = cellCenter(pair[0]), p1 = cellCenter(pair[1]);
  const fadeIn = clamp(G.guide.t / 0.35, 0, 1);
  const fadeOut = clamp((3.2 - G.guide.t) / 0.4, 0, 1);
  const alpha = Math.min(fadeIn, fadeOut);
  if (alpha <= 0.01) return;
  const pulse = 0.5 + 0.5*Math.sin(t*5.2);
  ctx.save();
  ctx.globalAlpha = alpha;
  for (const idx of pair){
    const r = cellRect(idx);
    const rad = Math.min(r.w, r.h)*0.22;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,224,120,' + (0.55 + 0.35*pulse).toFixed(3) + ')';
    ctx.lineWidth = 3 + 1.5*pulse;
    ctx.shadowColor = 'rgba(255,210,90,.95)'; ctx.shadowBlur = 12 + 8*pulse;
    rrPath(ctx, r.x+2, r.y+2, r.w-4, r.h-4, Math.max(5, rad-2)); ctx.stroke();
    ctx.restore();
  }
  const mx = (p0.x + p1.x)/2, my = (p0.y + p1.y)/2;
  const dx = p1.x - p0.x, dy = p1.y - p0.y;
  let cx, cy;
  if (Math.abs(dx) >= Math.abs(dy)){ cx = mx; cy = my - Math.min(L.tray.ch*0.42, 44); }
  else { cx = mx + Math.min(L.tray.cw*0.42, 44) * (dx >= 0 ? 1 : -1); cy = my; }
  // marching dotted path
  ctx.strokeStyle = '#FFE187';
  ctx.lineWidth = Math.max(3, L.tray.cw*0.035);
  ctx.lineCap = 'round';
  ctx.setLineDash([Math.max(6, L.tray.cw*0.09), Math.max(5, L.tray.cw*0.07)]);
  ctx.lineDashOffset = -((t*54) % 1000);
  ctx.shadowColor = 'rgba(255,200,80,.9)'; ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.quadraticCurveTo(cx, cy, p1.x, p1.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  // travelling pointing hand along the curve
  const u = (Math.sin(t*2.4 - Math.PI/2) + 1) / 2;
  const iu = 1 - u;
  const hx = iu*iu*p0.x + 2*iu*u*cx + u*u*p1.x;
  const hy = iu*iu*p0.y + 2*iu*u*cy + u*u*p1.y;
  drawHand(hx, hy + Math.sin(t*9)*2, Math.max(0.62, L.tray.cw/120));
  // label pill above the pair
  const txt = tr('guideDrag');
  const fs = Math.max(13, Math.round(Math.min(L.tray.cw*0.19, 21)));
  ctx.font = '900 ' + fs + 'px ' + FONT;
  const tw = ctx.measureText(txt).width;
  const pw = tw + fs*1.4, ph = fs*1.85;
  let ly = Math.min(p0.y, p1.y) - L.tray.ch*0.58;
  ly = Math.max(L.board.y + ph*0.55 + 4, ly);
  ctx.fillStyle = 'rgba(52,28,10,.92)';
  rrPath(ctx, mx - pw/2, ly - ph/2, pw, ph, ph/2); ctx.fill();
  ctx.strokeStyle = '#FFD66B'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#FFE187'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  ctx.fillText(txt, mx, ly+1);
  ctx.restore();
}

function drawScreenFx(t){
  if (G.flash > 0.01){
    ctx.save(); ctx.globalAlpha = Math.min(0.8, G.flash); ctx.fillStyle = '#FFF3D0'; ctx.fillRect(0,0,L.W,L.H); ctx.restore();
  }
  if (G.hurtFlash > 0.01){
    const g = ctx.createRadialGradient(L.W/2, L.H/2, Math.min(L.W,L.H)*0.30, L.W/2, L.H/2, Math.max(L.W,L.H)*0.72);
    g.addColorStop(0,'rgba(220,40,30,0)'); g.addColorStop(1,'rgba(220,40,30,' + (0.55*G.hurtFlash).toFixed(3) + ')');
    ctx.fillStyle = g; ctx.fillRect(0,0,L.W,L.H);
  }
  if (G.boost > 0){
    const pulse = 0.5 + 0.5*Math.sin(t*6);
    const g = ctx.createRadialGradient(L.W/2, L.H/2, Math.min(L.W,L.H)*0.36, L.W/2, L.H/2, Math.max(L.W,L.H)*0.72);
    g.addColorStop(0,'rgba(255,200,80,0)'); g.addColorStop(1,'rgba(255,190,60,' + (0.20 + 0.10*pulse).toFixed(3) + ')');
    ctx.fillStyle = g; ctx.fillRect(0,0,L.W,L.H);
  }
}

function render(t){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,L.W,L.H);
  if (G.mode === 'title'){ renderTitle(t); if (G.parts.length) drawParticles(ctx); return; }
  if (G.mode === 'showcase'){ renderShowcase(t); return; }
  ctx.fillStyle = '#281708'; ctx.fillRect(0,0,L.W,L.H);
  ctx.save();
  if (G.shake > 0.2){
    const a = rand(0,TAU);
    ctx.translate(Math.cos(a)*G.shake*0.9, Math.sin(a)*G.shake*0.9);
  }
  drawHudBar();
  drawBattle(t);
  drawBoardArea(t);
  drawParticles(ctx);
  ctx.restore();
  drawScreenFx(t);
}

// ---------------------------------------------------------------------------
// Showcase poster (?showcase=1) — character line-up for art review
// ---------------------------------------------------------------------------
function renderShowcase(t){
  const W = L.W, H = L.H;
  const g = ctx;
  let bg = g.createLinearGradient(0,0,0,H);
  bg.addColorStop(0,'#FCEDD0'); bg.addColorStop(0.55,'#F6DDB2'); bg.addColorStop(1,'#EFCC96');
  g.fillStyle = bg; g.fillRect(0,0,W,H);
  // faint paw pattern
  g.save(); g.globalAlpha = 0.05; g.fillStyle = '#8a5a2a';
  for (let i=0;i<70;i++){ const x = hash(i*3.3)*W, y = hash(i*7.1)*H, r = 7+hash(i*1.9)*10; g.beginPath(); g.ellipse(x,y,r,r*0.7,0,0,TAU); g.fill(); }
  g.restore();
  // header
  spacedText(g, 'CAT CAFÉ DEFENDER', W/2, H*0.070, 46, 4, '#FFF6DC', '#3A1F0B', 9, 900);
  g.fillStyle = '#7B4A24'; g.font = '900 17px ' + FONT; g.textAlign='center'; g.textBaseline='middle';
  g.fillText(tr('showcaseCrew'), W/2, H*0.132);
  g.strokeStyle='rgba(138,90,42,.4)'; g.lineWidth=2; g.beginPath(); g.moveTo(W*0.08, H*0.158); g.lineTo(W*0.92, H*0.158); g.stroke();

  // --- cats ---
  for (let i=0;i<6;i++){
    const x = W*(0.085 + i*0.166);
    const cy = H*0.355;
    const s = Math.min(W*0.165, H*0.36);
    // pedestal
    g.fillStyle = 'rgba(90,52,26,.16)'; g.beginPath(); g.ellipse(x, cy + s*0.44, s*0.46, s*0.10, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(201,131,31,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, cy + s*0.44, s*0.40, s*0.085, 0, 0, TAU); g.stroke();
    g.save(); g.translate(x, cy + Math.sin(t*1.7 + i)*4); g.scale(s/100, s/100);
    drawCat(g, i+1, t, {phase: i*1.9});
    g.restore();
    // level pill
    const pillW = 70, pillH = 24, py = H*0.546;
    g.fillStyle = '#7B4A24'; rrPath(g, x-pillW/2, py-pillH/2, pillW, pillH, 12); g.fill();
    g.fillStyle = '#FFE187'; g.font = '900 15px ' + FONT; g.fillText('Lv.' + (i+1), x, py+1);
    g.fillStyle = '#5C3D26'; g.font = '900 14px ' + FONT; g.fillText(tr('cat' + (i+1)), x, py + 28);
  }

  // --- enemies ---
  g.strokeStyle='rgba(138,90,42,.4)'; g.lineWidth=2; g.beginPath(); g.moveTo(W*0.08, H*0.645); g.lineTo(W*0.92, H*0.645); g.stroke();
  g.fillStyle = '#7B4A24'; g.font = '900 16px ' + FONT; g.fillText(tr('showcaseFoes'), W/2, H*0.675);
  const foes = [
    {type:'sparrow', x: W*0.17, s: 1.30},
    {type:'mouse',   x: W*0.40, s: 1.32},
    {type:'squirrel',x: W*0.63, s: 1.30},
    {type:'raccoon', x: W*0.845, s: 1.45}
  ];
  const groundY = H*0.845;
  for (const f of foes){
    const sc = f.s;
    g.fillStyle = 'rgba(40,20,8,.22)';
    g.beginPath(); g.ellipse(f.x, groundY + 2, 34*sc, 8*sc, 0, 0, TAU); g.fill();
    g.save(); g.translate(f.x, groundY - 41*sc); g.scale(sc, sc);
    drawEnemySprite(g, f.type, t, {phase: 1.2});
    g.restore();
    g.fillStyle = '#5C3D26'; g.font = '900 14px ' + FONT;
    g.fillText(tr('enemy_' + f.type), f.x, H*0.915);
  }
}

// ---------------------------------------------------------------------------
// Main update loop
// ---------------------------------------------------------------------------
function updatePlay(dt){
  G.time += dt;
  // beginner guide runs for the first ~3 seconds (or until the first merge)
  if (G.guide.active){
    G.guide.t += dt;
    if (G.guide.t >= 3.2) G.guide.active = false;
  }
  // spawn queue
  G.waveTime += dt;
  while (G.qi < G.queue.length && G.waveTime >= G.queue[G.qi].t){
    spawnEnemy(G.queue[G.qi].type);
    G.qi++;
  }
  updateEnemies(dt);
  if (G.mode !== 'play') return;
  // cats
  for (let i=0;i<CELLS;i++){
    const cat = G.cats[i];
    if (!cat) continue;
    if (cat.pop > 0) cat.pop = Math.max(0, cat.pop - dt*3.0);
    if (cat.fire > 0) cat.fire = Math.max(0, cat.fire - dt*6.5);
    cat.cd -= dt;
    if (cat.cd <= 0 && G.enemies.length > 0) fireCat(i, cat);
  }
  updateProjectiles(dt);
  updateFx(dt);
  // wave cleared?
  if (G.waveActive && !G.waveClearing && G.qi >= G.queue.length && G.enemies.length === 0){
    G.waveClearing = true;
    G.clearedT = 0.95;
    const bonus = 8 + G.wave*3;
    const n = 6;
    for (let i=0;i<n;i++) dropCoin(L.battle.x + L.battle.w*rand(0.32, 0.68), L.battle.y + L.battle.h*rand(0.42, 0.58), Math.max(1, Math.round(bonus/n)), i*0.04);
    updateHud();
  }
  if (G.waveClearing){
    G.clearedT -= dt;
    if (G.clearedT <= 0){
      G.waveClearing = false; G.waveActive = false;
      // optional midgame ad after every Nth wave (portal builds, e.g. after the wave-5 boss)
      const mgEvery = AdAdapter.midgameEvery;
      if (AdAdapter.isReal() && mgEvery > 0 && G.wave % mgEvery === 0){
        G.adBusy = 'midgame';
        AdAdapter.gameplayStop();
        AdAdapter.midgame(()=>{ G.adBusy = null; openCards(); });
      } else {
        openCards();
      }
    }
  }
}

function update(dt){
  G.t += dt;
  if (G.mode === 'title'){
    if (G.titleConfetti > 0 || G.parts.length){ G.titleConfetti = Math.max(0, G.titleConfetti - dt); updateFx(dt); }
    return;
  }
  if (G.mode === 'showcase') return;
  if (G.ad){ updateAd(dt); return; }
  if (G.adBusy) return;
  if (G.paused) return;
  if (G.banner){ G.banner.t += dt; if (G.banner.t > G.banner.dur) G.banner = null; }
  if (G.boost > 0) G.boost = Math.max(0, G.boost - dt);
  if (G.mode === 'play'){
    if (G.hitstop > 0){ G.hitstop -= dt; G.shake = Math.max(0, G.shake - dt*38); return; }
    updatePlay(dt * G.speedMul);
    updateHud();
  } else if (G.mode === 'over'){
    G.overT += dt;
    updateFx(dt);
  }
}

let lastFrame = 0;
function renderFx(){
  if (!fxCtx) return;
  fxCtx.setTransform(dpr,0,0,dpr,0,0);
  fxCtx.clearRect(0,0,L.W,L.H);
  let any = false;
  for (const p of G.parts){
    if (p.kind !== 'confetti') continue;
    if (!any){ any = true; }
    const k = p.age / p.life;
    fxCtx.save();
    fxCtx.globalAlpha = k > 0.72 ? Math.max(0, (1-k)/0.28) : 1;
    fxCtx.translate(p.x, p.y);
    fxCtx.rotate(p.rot||0);
    fxCtx.fillStyle = p.color;
    const s = p.size;
    fxCtx.fillRect(-s*0.5, -s*0.32, s, s*0.64);
    fxCtx.fillStyle = 'rgba(255,255,255,.35)';
    fxCtx.fillRect(-s*0.5, -s*0.32, s, s*0.18);
    fxCtx.restore();
  }
  if (!any && renderFx._last) fxCtx.clearRect(0,0,L.W,L.H);
  renderFx._last = any;
}
function frame(now){
  if (!lastFrame) lastFrame = now;
  let dt = (now - lastFrame) / 1000;
  lastFrame = now;
  if (dt > 0.05) dt = 0.05;
  if (dt < 0) dt = 0;
  update(dt);
  render(G.t);
  renderFx();
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------------
// Input — pointer drag & tap-to-merge
// ---------------------------------------------------------------------------
function evtPt(e){
  const r = canvas.getBoundingClientRect();
  return {x: e.clientX - r.left, y: e.clientY - r.top};
}
canvas.addEventListener('pointerdown', e=>{
  if (G.mode !== 'play' || G.ad || G.adBusy || G.paused) return;
  Sound.unlock();
  const pt = evtPt(e);
  const idx = cellAt(pt.x, pt.y);
  if (idx < 0){ if (G.sel >= 0) G.sel = -1; return; }
  if (!G.cats[idx]){
    if (G.sel >= 0){ const from = G.sel; G.sel = -1; mergeOrMove(from, idx); }
    return;
  }
  e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch(err){}
  G.drag = {id: e.pointerId, from: idx, x: pt.x, y: pt.y, sx: pt.x, sy: pt.y, moved: false};
});
canvas.addEventListener('pointermove', e=>{
  const d = G.drag;
  if (!d || d.id !== e.pointerId) return;
  const pt = evtPt(e);
  d.x = pt.x; d.y = pt.y;
  if (!d.moved && Math.hypot(pt.x - d.sx, pt.y - d.sy) > 7) d.moved = true;
  if (d.moved) e.preventDefault();
});
function endDrag(e, cancel){
  const d = G.drag;
  if (!d || d.id !== e.pointerId) return;
  G.drag = null;
  if (cancel) return;
  if (d.moved){
    const pt = evtPt(e);
    const to = cellAt(pt.x, pt.y);
    if (to >= 0 && to !== d.from) mergeOrMove(d.from, to);
    G.sel = -1;
  } else {
    if (G.sel < 0){ G.sel = d.from; Sound.sfx('select'); }
    else if (G.sel === d.from){ G.sel = -1; }
    else { const from = G.sel; G.sel = -1; mergeOrMove(from, d.from); }
  }
}
canvas.addEventListener('pointerup', e=> endDrag(e, false));
canvas.addEventListener('pointercancel', e=> endDrag(e, true));
canvas.addEventListener('contextmenu', e=> e.preventDefault());

// ---------------------------------------------------------------------------
// DOM wiring & init
// ---------------------------------------------------------------------------
el.btnPlay.addEventListener('click', ()=>{ Sound.unlock(); startGame(); });
el.btnSummon.addEventListener('click', ()=>{ Sound.unlock(); summon(); });
el.btnBoost.addEventListener('click', ()=>{ Sound.unlock(); requestBoost(); });
el.btnSpeed.addEventListener('click', ()=>{ toggleSpeed(); });
el.btnReroll.addEventListener('click', ()=>{ requestReroll(); });
el.btnRevive.addEventListener('click', ()=>{ requestRevive(); });
el.btnAgain.addEventListener('click', ()=>{ Sound.unlock(); Sound.sfx('select'); startGame(); });
el.btnSound.addEventListener('click', ()=>{
  const on = !Sound.enabled;
  el.btnSound.classList.toggle('muted', !on);
  Sound.setEnabled(on);
});
if (!Sound.enabled) el.btnSound.classList.add('muted');
el.btnPause.addEventListener('click', ()=>{ Sound.unlock(); togglePause(); });
el.btnResume.addEventListener('click', ()=>{ Sound.unlock(); closePause(); });
el.btnHome.addEventListener('click', ()=>{ goHome(); });
el.btnLang.addEventListener('click', (e)=>{
  e.stopPropagation();
  el.langPop.classList.toggle('hidden');
  Sound.sfx('select');
});
el.langPop.addEventListener('click', (e)=>{
  const b = e.target && e.target.closest ? e.target.closest('button[data-lang]') : null;
  if (!b) return;
  const code = b.getAttribute('data-lang');
  el.langPop.classList.add('hidden');
  setLanguage(code, true);
  Sound.sfx('select');
});
document.addEventListener('pointerdown', (e)=>{
  if (el.langPop.classList.contains('hidden')) return;
  if (el.langPop.contains(e.target) || el.btnLang.contains(e.target)) return;
  el.langPop.classList.add('hidden');
});
// auto-pause + mute when the tab goes to the background (CrazyGames / Y8 QA)
document.addEventListener('visibilitychange', ()=>{
  if (document.hidden){
    Sound.setSilenced(true);
    if (G.mode === 'play' && !G.paused) openPause(true);
  } else {
    Sound.setSilenced(false);
  }
});

window.addEventListener('keydown', e=>{
  if (e.repeat) return;
  if (e.code === 'Space'){
    e.preventDefault();
    if (G.paused){ closePause(); return; }
    if (G.mode === 'play'){ Sound.unlock(); summon(); }
    else if (G.mode === 'title'){ Sound.unlock(); startGame(); }
  } else if (e.key === 's' || e.key === 'S'){ toggleSpeed(); }
  else if (e.key === 'b' || e.key === 'B'){ requestBoost(); }
  else if (e.key === 'p' || e.key === 'P'){ togglePause(); }
  else if (e.key === 'Escape'){
    if (!el.langPop.classList.contains('hidden')) el.langPop.classList.add('hidden');
    else if (G.paused) closePause();
    else G.sel = -1;
  }
});

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', ()=> setTimeout(resize, 150));
if (window.visualViewport) window.visualViewport.addEventListener('resize', ()=>{ resize(); });

// ---------------------------------------------------------------------------
// Pause (button + auto-pause when the tab goes to the background)
// ---------------------------------------------------------------------------
function openPause(auto){
  if (G.mode !== 'play' || G.paused) return;
  G.paused = true; G.drag = null; G.sel = -1;
  AdAdapter.gameplayStop();
  el.pauseOverlay.classList.remove('hidden');
  el.btnPause.classList.add('on');
  if (!auto) Sound.sfx('select');
}
function closePause(){
  if (!G.paused) return;
  G.paused = false;
  el.pauseOverlay.classList.add('hidden');
  el.btnPause.classList.remove('on');
  if (G.mode === 'play') AdAdapter.gameplayStart();
  Sound.unlock();
  Sound._restartBgm();
  Sound.sfx('select');
}
function togglePause(){
  if (G.mode !== 'play') return;
  if (G.paused) closePause(); else openPause(false);
}
function goHome(){
  G.paused = false; G.drag = null; G.sel = -1;
  AdAdapter.gameplayStop();
  el.pauseOverlay.classList.add('hidden');
  el.overOverlay.classList.add('hidden');
  el.cardsOverlay.classList.add('hidden');
  el.adOverlay.classList.add('hidden');
  el.hud.classList.add('hidden');
  el.controls.classList.add('hidden');
  el.btnPause.classList.add('hidden');
  el.btnPause.classList.remove('on');
  el.titleOverlay.classList.remove('hidden');
  G.mode = 'title';
  G.enemies = []; G.proj = []; G.parts = []; G.floats = []; G.coinFx = [];
  showTitleBest();
  Sound.sfx('select');
}

// ---------------------------------------------------------------------------
// Title record badges & language switching
// ---------------------------------------------------------------------------
function showTitleBest(){
  const any = G.bestWave > 0 || G.bestCoins > 0;
  el.titleBest.classList.toggle('hidden', !any);
  el.tbWave.textContent = G.bestWave;
  el.tbCoins.textContent = G.bestCoins;
  el.tbTier.textContent = 'Lv.' + G.bestTier;
  const today = todayStr();
  if (G.dailyDate === today && (G.dailyWave > 0 || G.dailyCoins > 0)){
    el.titleDaily.classList.remove('hidden');
    el.tbDaily.textContent = tr('dailyFmt', {w: G.dailyWave, c: G.dailyCoins});
  } else {
    el.titleDaily.classList.add('hidden');
  }
}

function buildLangPop(){
  el.langPop.innerHTML = '';
  I18N.LANGS.forEach(l => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lang-btn';
    b.setAttribute('data-lang', l.code);
    b.setAttribute('role', 'menuitem');
    b.setAttribute('aria-label', l.name);
    const code = document.createElement('span');
    code.className = 'lang-code';
    code.textContent = l.short;
    const nm = document.createElement('span');
    nm.textContent = l.name;
    b.appendChild(code); b.appendChild(nm);
    el.langPop.appendChild(b);
  });
}

function applyI18nDom(){
  document.documentElement.lang = I18N.lang === 'zh' ? 'zh-Hant' : I18N.lang;
  document.title = tr('appTitle');
  document.querySelectorAll('[data-i18n]').forEach(n => {
    const s = tr(n.getAttribute('data-i18n'));
    if (s != null && s !== '') n.textContent = s;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(n => {
    const s = tr(n.getAttribute('data-i18n-aria'));
    if (s != null) n.setAttribute('aria-label', s);
  });
  el.langCur.textContent = I18N.labelOf(I18N.lang);
  el.langPop.querySelectorAll('button[data-lang]').forEach(b => {
    const on = b.getAttribute('data-lang') === I18N.lang;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  // canvas title cache (title words + tagline)
  titleKey = '';
  buildTitleCache();
  // refresh cached HUD labels
  hudCache.cost = -1; hudCache.free = -1; hudCache.full = null; hudCache.boostTxt = '';
  if (G.mode !== 'title' && G.mode !== 'showcase') updateHud();
  if (G.mode === 'cards') renderCards();
  if (G.mode === 'over') refreshOverTexts();
  showTitleBest();
}

function setLanguage(code, save){
  if (!I18N.has(code)) return;
  I18N.setLang(code);
  if (save) saveLS('ccd_lang', code);
  applyI18nDom();
}

function init(){
  buildLangPop();
  AdAdapter.autoInstall();
  resize();
  const q = (location.search || '') + ' ' + (location.hash || '');
  if (/showcase/i.test(q)){
    G.mode = 'showcase';
    el.titleOverlay.classList.add('hidden');
    el.hud.classList.add('hidden');
    el.controls.classList.add('hidden');
    el.btnSound.classList.add('hidden');
    el.btnLang.classList.add('hidden');
    el.btnPause.classList.add('hidden');
    el.credit.classList.add('hidden');
  } else {
    G.mode = 'title';
    el.btnPause.classList.add('hidden');
  }
  applyI18nDom();
  // confetti on the title when the last run set a new record (one-shot, this tab)
  try {
    if (sessionStorage.getItem('ccd_new_record') === '1'){
      sessionStorage.removeItem('ccd_new_record');
      G.titleConfetti = 2.6;
      spawnConfetti(90);
    }
  } catch(e){}
  requestAnimationFrame(frame);
}

// Dev / QA hooks (used by the Playwright verification script)
window.CCD = {
  G, L,
  startGame, summon, mergeOrMove, mergeableSet, addCat, cellCenter, cellRect, cellAt,
  chooseCard, openCards, beginWave, spawnEnemy, fireCat, killEnemy, doRevive, gameOver,
  requestBoost, requestReroll, requestRevive, toggleSpeed, updateHud, grantCat, healHearts,
  togglePause, openPause, closePause, goHome, guidePair, setLanguage, applyI18nDom,
  refreshOverTexts, showTitleBest, recordWave, recordCoins, recordTier, spawnConfetti,
  Sound, AdAdapter, I18N, exOf, enemyY,
  get cards(){ return G.cards; },
  get lang(){ return I18N.lang; }
};

init();

})();
