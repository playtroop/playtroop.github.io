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
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
 }catch(error){throw new Error('Bu tarayıcı WebGL grafik desteği sunmuyor: '+error.message)}

 // Prosedürel stüdyo ortamı PMREM ile filtrelenerek PBR yüzeylere yansıtılır.
 const pmrem=new THREE.PMREMGenerator(renderer);
 pmrem.compileEquirectangularShader();
 const environment=new RoomEnvironment();
 const envTarget=pmrem.fromScene(environment,.04);
 scene.environment=envTarget.texture;
 scene.environmentIntensity=.72;
 environment.dispose?.();
 pmrem.dispose();

 const camera=createScene.camera;
 const composer=new EffectComposer(renderer);
 composer.addPass(new RenderPass(scene,camera));
 // Yalnızca parlak/emissive yüzeyler eşik üstüne çıkarak bloom üretir.
 const bloom=new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth,window.innerHeight),
  .62,.55,.88
 );
 composer.addPass(bloom);
 composer.addPass(new OutputPass());

 const basePixelRatio=Math.min(window.devicePixelRatio||1,1.6);
 let qualityScale=1;
 let frameAverage=16.7;
 let lastFrame=performance.now();
 let lastAdjustment=lastFrame;
 let slowTime=0,fastTime=0;
 let qualityLabel='YÜKSEK';

 function applyQuality(){
  const ratio=basePixelRatio*qualityScale;
  renderer.setPixelRatio(ratio);
  renderer.setSize(window.innerWidth,window.innerHeight,false);
  composer.setPixelRatio(ratio);
  composer.setSize(window.innerWidth,window.innerHeight);
  bloom.strength=qualityScale<.8?.38:.62;
  qualityLabel=qualityScale<.75?'PERFORMANS':qualityScale<.95?'DENGELİ':'YÜKSEK';
 }
 function adaptQuality(now){
  const frameTime=Math.min(100,now-lastFrame);
  lastFrame=now;
  frameAverage=THREE.MathUtils.lerp(frameAverage,frameTime,.08);
  const elapsed=(now-lastAdjustment)/1000;
  if(frameAverage>23){slowTime+=elapsed;fastTime=0;}
  else if(frameAverage<15){fastTime+=elapsed;slowTime=0;}
  else{slowTime=Math.max(0,slowTime-elapsed*.5);fastTime=0;}
  lastAdjustment=now;
  let next=qualityScale;
  if(slowTime>2.8&&qualityScale>.65){next=Math.max(.65,qualityScale-.15);slowTime=0;}
  else if(fastTime>8&&qualityScale<1){next=Math.min(1,qualityScale+.1);fastTime=0;}
  if(next!==qualityScale){qualityScale=next;applyQuality();}
 }
 function resize(){
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  applyQuality();
 }
 return {
  THREE,scene,camera,renderer,composer,bloom,
  render(){adaptQuality(performance.now());composer.render();},
  resize,
  getQuality(){return {label:qualityLabel,scale:qualityScale,fps:Math.round(1000/frameAverage)}}
 };
}
