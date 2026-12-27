import { createEngine } from './core/engine.js';
import { createWorld } from './world/world.js';
import { createPlayer } from './player/player.js';
import { createInput } from './controls/input.js';
import { setupFullscreen } from './core/fullscreen.js';

const $=id=>document.getElementById(id);
const engine=await createEngine(document.querySelector('#viewport'));
const world=createWorld(engine);
const player=createPlayer(engine,world);
const input=createInput(document.querySelector('#viewport'));
const fullscreen=setupFullscreen();
let active=false,paused=false,last=performance.now(),collected=0;
const crystals=world.crystals;
function notify(text){$('message').textContent=text}
function updateHud(){$('crystals').textContent=collected}
function start(){
 $('intro').classList.add('hidden');$('pause').classList.add('hidden');
 fullscreen.enter();input.activate();active=true;paused=false;last=performance.now();notify('Kristalleri ara. Antik kapı seni bekliyor.');
 if(input.isTouch)$('mobileUI').style.display='block';
}
$('play').addEventListener('click',start);
$('resume').addEventListener('click',()=>{paused=false;$('pause').classList.add('hidden');last=performance.now();});
$('fullscreen').addEventListener('click',()=>fullscreen.enter());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!paused){paused=true;$('pause').classList.remove('hidden')}});
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)notify('Tam ekran keşif modu aktif.');});
function frame(now){
 requestAnimationFrame(frame);
 const dt=Math.min((now-last)/1000,.04);last=now;
 if(active&&!paused){
  input.update();
  player.update(dt,input,world);
  world.update(dt,player);
  for(const crystal of crystals){if(!crystal.userData.collected&&player.position.distanceTo(crystal.position)<1.7){crystal.userData.collected=true;crystal.visible=false;collected++;updateHud();notify('Kristal bulundu! '+collected+'/5');}}
  if(collected===5&&player.position.distanceTo(world.exit.position)<3){notify('Tapınak tamamlandı! Başardın.');active=false;$('pause').classList.remove('hidden');$('pause').querySelector('h2').textContent='TAPINAK TAMAMLANDI';$('resume').textContent='YENİDEN KEŞFET';$('resume').onclick=()=>location.reload();}
 }
 engine.render(now);
}
$('loading').textContent='HAZIR';
requestAnimationFrame(frame);
window.addEventListener('resize',()=>engine.resize());
