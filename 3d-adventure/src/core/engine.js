import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createScene } from './scene.js';

export async function createEngine(canvas){
 const scene=createScene();
 let renderer;
 try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  renderer.setSize(window.innerWidth,window.innerHeight);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 }catch(error){throw new Error('Bu tarayıcı WebGL grafik desteği sunmuyor: '+error.message)}
 const pmrem=new THREE.PMREMGenerator(renderer);
 pmrem.compileEquirectangularShader();
 const environment=new RoomEnvironment();
 const envTarget=pmrem.fromScene(environment,.04);
 scene.environment=envTarget.texture;scene.environmentIntensity=.72;
 environment.dispose?.();pmrem.dispose();
 const camera=createScene.camera;
 const composer=new EffectComposer(renderer);
 composer.addPass(new RenderPass(scene,camera));
 const bloom=new UnrealBloomPass(new THREE.Vector2(window.innerWidth,window.innerHeight),.62,.55,.88);
 composer.addPass(bloom);composer.addPass(new OutputPass());

 const basePixelRatio=Math.min(window.devicePixelRatio||1,1.6);
 const profiles={low:{scale:.62,label:'DÜŞÜK'},medium:{scale:.82,label:'ORTA'},high:{scale:1,label:'YÜKSEK'}};
 let selected='high',qualityScale=1,frameAverage=16.7,lastFrame=performance.now(),lastAdjustment=lastFrame;
 let slowTime=0,fastTime=0;
 function applyQuality(){
  const ratio=basePixelRatio*qualityScale;
  renderer.setPixelRatio(ratio);renderer.setSize(window.innerWidth,window.innerHeight,false);
  composer.setPixelRatio(ratio);composer.setSize(window.innerWidth,window.innerHeight);
  bloom.strength=qualityScale<.72?.32:qualityScale<.92?.45:.62;
 }
 function setQuality(level){
  if(!profiles[level])return;
  selected=level;qualityScale=profiles[level].scale;slowTime=fastTime=0;applyQuality();
 }
 function adaptQuality(now){
  const frameTime=Math.min(100,now-lastFrame);lastFrame=now;
  frameAverage=THREE.MathUtils.lerp(frameAverage,frameTime,.08);
  const elapsed=(now-lastAdjustment)/1000;lastAdjustment=now;
  if(frameAverage>24){slowTime+=elapsed;fastTime=0;}
  else if(frameAverage<15){fastTime+=elapsed;slowTime=0;}
  else{slowTime=Math.max(0,slowTime-elapsed*.5);fastTime=0;}
  const ceiling=profiles[selected].scale;
  let next=qualityScale;
  if(slowTime>2.5&&qualityScale>.55){next=Math.max(.55,qualityScale-.12);slowTime=0;}
  else if(fastTime>8&&qualityScale<ceiling){next=Math.min(ceiling,qualityScale+.08);fastTime=0;}
  if(next!==qualityScale){qualityScale=next;applyQuality();}
 }
 function resize(){
  camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();applyQuality();
 }
 return {
  THREE,scene,camera,renderer,composer,bloom,
  render(){adaptQuality(performance.now());composer.render();},
  resize,setQuality,
  getQuality(){
   const profile=profiles[selected];
   let label=profile.label;
   if(qualityScale<profile.scale-.03)label+=' · OTOMATİK';
   return {label,scale:qualityScale,fps:Math.round(1000/frameAverage),selected};
  }
 };
}
