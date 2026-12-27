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
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.08;
 }catch(error){throw new Error('Bu tarayıcı WebGL2 grafik desteği sunmuyor: '+error.message)}
 const pmrem=new THREE.PMREMGenerator(renderer);
 scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
 pmrem.dispose();
 const composer=new EffectComposer(renderer);
 composer.addPass(new RenderPass(scene,createScene.camera));
 const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.48,.65,.82);
 composer.addPass(bloom);composer.addPass(new OutputPass());
 const camera=createScene.camera;
 return {THREE,scene,camera,renderer,composer,render(){composer.render()},resize(){const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);composer.setSize(w,h);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}};
}
