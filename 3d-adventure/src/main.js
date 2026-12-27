import { createEngine } from './core/engine.js';
import { createWorld } from './world/world.js';
import { createPlayer } from './player/player.js';
import { createInput } from './controls/input.js';
import { setupFullscreen } from './core/fullscreen.js';
import { createGameLoop } from './core/gameLoop.js';

const $=id=>document.getElementById(id);
const loading=$('loading');
let engine,world,player,input,fullscreen,loop;
let active=false,paused=false,collected=0,completed=false,crystals=[];
let lastHudUpdate=0;
function notify(text){const el=$('message');if(el)el.textContent=text;}
function updateHud(){const el=$('crystals');if(el)el.textContent=String(collected);}
function showGate(){$('fullscreenGate').classList.remove('hidden');$('intro').classList.add('hidden');$('pause').classList.add('hidden');}
function showIntro(){$('fullscreenGate').classList.add('hidden');$('intro').classList.remove('hidden');$('pause').classList.add('hidden');}
function showPause(title='DURAKLATILDI',button='DEVAM ET'){
 $('pause').querySelector('h2').textContent=title;$('resume').textContent=button;$('pause').classList.remove('hidden');
}
function startGame(){
 $('intro').classList.add('hidden');$('fullscreenGate').classList.add('hidden');$('pause').classList.add('hidden');
 active=true;paused=false;loop.resetClock();input.activate();notify('WASD / ok tuşlarıyla ilerle. E ile kristalleri topla.');
 if(input.isTouch)$('mobileUI').style.display='block';
}
async function enterAndStart(){const ok=await fullscreen.enter();if(!ok)notify('Tam ekran açılamadı. Pencere modunda devam edebilirsin.');startGame();}
function resumeGame(){paused=false;$('pause').classList.add('hidden');loop.resetClock();if(!fullscreen.isActive())notify('Pencere modunda devam ediyorsun.');}
function interact(){
 let nearest=null,nearestDistance=3.2;
 for(const crystal of crystals){
  if(crystal.userData.collected)continue;
  const d=player.position.distanceTo(crystal.position);
  if(d<nearestDistance){nearest=crystal;nearestDistance=d;}
 }
 if(nearest){
  nearest.userData.collected=true;nearest.visible=false;collected++;updateHud();
  notify('Kristal toplandı! '+collected+'/5');
  return;
 }
 const exitDistance=player.position.distanceTo(world.exit.position);
 if(exitDistance<5){
  if(collected===crystals.length){
   completed=true;active=false;paused=true;showPause('TAPINAK TAMAMLANDI','YENİDEN BAŞLAT');
   $('resume').onclick=()=>location.reload();
  }else notify('Kapı kilitli. '+(crystals.length-collected)+' kristal daha bulmalısın.');
 }else notify('Yakında etkileşime geçilecek bir hedef yok.');
}
function update(dt){
 if(!active||paused||completed)return;
 input.update();player.update(dt,input);world.update(dt,player);
 if(input.consumeInteract())interact();
 const now=performance.now();
 if(now-lastHudUpdate>250){
  lastHudUpdate=now;
  const q=engine.getQuality();
  $('fpsValue').textContent=q.fps+' FPS';
  $('qualityValue').textContent=q.label;
  $('qualitySelect').value=q.selected;
  let nearest=Infinity;
  for(const crystal of crystals)if(!crystal.userData.collected)nearest=Math.min(nearest,player.position.distanceTo(crystal.position));
  const exitDistance=player.position.distanceTo(world.exit.position);
  if(nearest<3.2)notify('HEDEF YAKIN · E / ETKİLEŞİM ile kristali al');
  else if(exitDistance<5)notify(collected===crystals.length?'E / ETKİLEŞİM · PORTALI AÇ':'PORTAL KİLİTLİ · '+(crystals.length-collected)+' KRİSTAL GEREKLİ');
 }
}
function render(){if(engine)engine.render();}
function handleFullscreenChange(isFullscreen){
 if(!isFullscreen&&active&&!paused&&!completed){paused=true;showPause('TAM EKRANDAN ÇIKILDI','TEKRAR TAM EKRAN');notify('Tam ekrandan çıktın. Devam etmek için yeniden başlat.');}
}
async function init(){
 try{
  engine=await createEngine($('viewport'));world=createWorld(engine);player=createPlayer(engine,world);
  input=createInput($('viewport'));fullscreen=setupFullscreen(handleFullscreenChange);crystals=world.crystals;
  loop=createGameLoop({update,render,onError(){active=false;paused=true;notify('Oyun durdu. Sayfayı yenileyip tekrar deneyebilirsin.');showPause('BİR HATA OLUŞTU','YENİDEN BAŞLAT');$('resume').onclick=()=>location.reload();}});
  $('play').addEventListener('click',startGame);$('gateStart').addEventListener('click',enterAndStart);$('gateContinue').addEventListener('click',startGame);
  $('resume').addEventListener('click',async()=>{
   if(!completed&&active&&paused&&!fullscreen.isActive()){const ok=await fullscreen.enter();if(!ok)notify('Tam ekran açılamadı; pencere modunda devam ediliyor.');}
   resumeGame();
  });
  $('fullscreen').addEventListener('click',()=>fullscreen.enter());
  $('qualitySelect').addEventListener('change',e=>{engine.setQuality(e.target.value);const q=engine.getQuality();$('qualityValue').textContent=q.label;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&!paused&&!fullscreen.isActive()){paused=true;showPause('DURAKLATILDI','DEVAM ET');}});
  window.addEventListener('resize',()=>engine.resize(),{passive:true});
  window.addEventListener('orientationchange',()=>setTimeout(()=>engine.resize(),100),{passive:true});
  loop.start();loading.textContent='HAZIR';
  const autoEntered=await fullscreen.enter();if(autoEntered)showIntro();else showGate();
 }catch(error){
  loading.textContent='GRAFİK MOTORU BAŞLATILAMADI';
  notify('WebGL desteklenmiyor veya başlatılamadı. Güncel bir tarayıcı deneyebilirsin.');showGate();
 }
}
init();
