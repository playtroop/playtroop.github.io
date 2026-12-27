import { createEngine } from './core/engine.js';
import { createWorld } from './world/world.js';
import { createPlayer } from './player/player.js';
import { createInput } from './controls/input.js';
import { setupFullscreen } from './core/fullscreen.js';
import { createGameLoop } from './core/gameLoop.js';

const $=id=>document.getElementById(id);
const loading=$('loading');
let engine,world,player,input,fullscreen,loop;
let active=false,paused=false,collected=0,completed=false;
let crystals=[];
function notify(text){const el=$('message');if(el)el.textContent=text;}
function updateHud(){const el=$('crystals');if(el)el.textContent=String(collected);}
function showGate(){ $('fullscreenGate').classList.remove('hidden');$('intro').classList.add('hidden');$('pause').classList.add('hidden');}
function showIntro(){ $('fullscreenGate').classList.add('hidden');$('intro').classList.remove('hidden');$('pause').classList.add('hidden');}
function showPause(title='DURAKLATILDI',button='DEVAM ET'){
 $('pause').querySelector('h2').textContent=title;$('resume').textContent=button;$('pause').classList.remove('hidden');
}
function startGame(){
 $('intro').classList.add('hidden');$('fullscreenGate').classList.add('hidden');$('pause').classList.add('hidden');
 active=true;paused=false;loop.resetClock();input.activate();notify('Kristalleri ara. Antik kapı seni bekliyor.');
 if(input.isTouch)$('mobileUI').style.display='block';
}
async function enterAndStart(){
 const ok=await fullscreen.enter();
 if(!ok)notify('Tarayıcı tam ekrana izin vermedi. Pencere modunda başlayabilirsin.');
 startGame();
}
function resumeGame(){paused=false;$('pause').classList.add('hidden');loop.resetClock();if(!fullscreen.isActive())notify('Pencere modunda devam ediyorsun.');}
function update(dt){
 if(!active||paused||completed)return;
 input.update();
 player.update(dt,input,world);
 world.update(dt,player);
 for(const crystal of crystals){
  if(!crystal.userData.collected&&player.position.distanceTo(crystal.position)<1.7){
   crystal.userData.collected=true;crystal.visible=false;collected++;updateHud();notify('Kristal bulundu! '+collected+'/5');
  }
 }
 if(collected===crystals.length&&player.position.distanceTo(world.exit.position)<3){
  completed=true;active=false;showPause('TAPINAK TAMAMLANDI','YENİDEN BAŞLAT');
  $('resume').onclick=()=>location.reload();
 }
}
function render(){if(engine)engine.render();}
function handleFullscreenChange(isFullscreen){
 if(!isFullscreen&&active&&!paused&&!completed){
  paused=true;showPause('TAM EKRANDAN ÇIKILDI','TEKRAR TAM EKRAN');
  notify('Tam ekrandan çıktın. Devam etmek için yeniden başlat.');
 }
}
async function init(){
 try{
  engine=await createEngine($('viewport'));
  world=createWorld(engine);player=createPlayer(engine,world);
  input=createInput($('viewport'));fullscreen=setupFullscreen(handleFullscreenChange);
  crystals=world.crystals;
  loop=createGameLoop({update,render,onError(error){console.error('Game loop error:',error);active=false;paused=true;notify('Oyun durdu. Sayfayı yenileyip tekrar deneyebilirsin.');showPause('BİR HATA OLUŞTU','YENİDEN BAŞLAT');$('resume').onclick=()=>location.reload();}});
  $('play').addEventListener('click',startGame);
  $('gateStart').addEventListener('click',enterAndStart);
  $('gateContinue').addEventListener('click',startGame);
  $('resume').addEventListener('click',async()=>{
   if(!completed&&active&&paused&&!fullscreen.isActive()){
    const ok=await fullscreen.enter();if(!ok)notify('Tam ekran açılamadı; pencere modunda devam ediliyor.');
   }
   resumeGame();
  });
  $('fullscreen').addEventListener('click',()=>fullscreen.enter());
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&active&&!paused&&!fullscreen.isActive()){
    paused=true;showPause('DURAKLATILDI','DEVAM ET');
   }
  });
  window.addEventListener('resize',()=>engine.resize(),{passive:true});
  window.addEventListener('orientationchange',()=>setTimeout(()=>engine.resize(),100),{passive:true});
  loop.start();
  loading.textContent='HAZIR';
  // Browsers normally reject fullscreen without a user gesture. The gate is the graceful fallback.
  const autoEntered=await fullscreen.enter();
  if(autoEntered)showIntro();else showGate();
 }catch(error){
  console.error('Lost Temple initialization failed:',error);
  loading.textContent='GRAFİK MOTORU BAŞLATILAMADI';
  notify('WebGL desteklenmiyor veya başlatılamadı. Güncel bir tarayıcı deneyebilirsin.');
  showGate();
 }
}
init();
