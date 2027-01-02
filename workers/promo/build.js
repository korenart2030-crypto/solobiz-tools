// Build private variants from the same canonical sources as the public site.
// Fail on stale anchors instead of changing paid or anonymous behaviour.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {Script} from 'node:vm';
import {fileURLToPath} from 'node:url';
process.chdir(dirname(fileURLToPath(import.meta.url)));
function emit(path,code) {
  new Script(code,{filename:path});
  const file='dist/__mang/'+path;
  mkdirSync(dirname(file),{recursive:true});
  writeFileSync(file,code);
}
function variant(path,changes){
  let source=readFileSync('../../'+path,'utf8');
  for(const [old,next] of changes){
    if(source.split(old).length!==2) throw Error(path+' anchor: '+old);
    source=source.replace(old,()=>next);
  }
  emit(path,source);
}
variant('play/cat-cafe-defender/game.js',[
  ['function startAd(kind, cb){',`function startAd(kind, cb){
  if(window.KPMangVIP?.active){
    if(!G.ad && !G.adBusy){cb();updateHud();}
    return;
  }`],
  ['if (AdAdapter.isReal() && mgEvery > 0', 'if (!window.KPMangVIP?.active && AdAdapter.isReal() && mgEvery > 0']
]);
emit('start.js',readFileSync('start.js','utf8'));
variant('assets/js/monetize.js',[
  ['var C = ctx();',"var C = ctx(); if(C.page==='read' && window.KPMangVIP?.active) C.free=true;"],
  ['function isAdFree() {','function isAdFree() { if(window.KPMangVIP?.active) return true;']
]);
variant('play/shared/core.t5.js',[
  ['function isGameUnlocked(){return isAi()}','function isGameUnlocked(){return window.KPMangVIP?.active || isAi()}'],
  ['return stageLockBase(id,idx)&&!isAi()', 'return stageLockBase(id,idx)&&!isGameUnlocked()']
]);
variant('play/fortune/shared/fortune-gate.js',[
  ['cur && cur.owner && cur.open','cur && (cur.owner || g.KPMangVIP?.active) && cur.open'],
  ['var token = memberToken();\n    if (token === cur.owner) return;',
   `var token = memberToken();
    if(g.KPMangVIP?.active){
      cur.owner=token;cur.open=cur.vip=true;cur.turn++;
      paint(true,true);
      if(!token) cur.root.querySelector('[data-fx-save]')?.classList.add('fx-hidden');
      return;
    }
    if (token === cur.owner) return;`],
  ['if (!authorized() || entry.saving', 'if (!entry.owner || !authorized() || entry.saving']
]);
variant('assets/js/pet-snacks-engine.js',[
  ['function feed(now) {','function feed(now, vipFed) {'],
  ['if (st.snacks < 1) {','if (!vipFed && st.snacks < 1) {'],
  ['st.snacks -= 1;','if (!vipFed) st.snacks -= 1;']
]);
variant('assets/js/pet-assistant-card.js',[
  ['var st = state;', 'var st = Object.assign({},state,{snacks:state.snacks+(w.KPMangVIP?.snacks||0)});'],
  ['function onFeed() {',`document.addEventListener('mang:balance',function(){ updatePet(true); });
    function onFeed() {`],
  ['var res = engine.feed();',`if(w.KPMangVIP?.snacks) {
        return w.KPMangVIP.feed().then(function(ok){if(ok)return engine.feed(undefined,true);});
      }
      var res = engine.feed();`]
]);
