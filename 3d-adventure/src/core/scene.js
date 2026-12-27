import * as THREE from 'three';

export function createScene(){
 const scene=new THREE.Scene();
 scene.background=new THREE.Color('#91a8b5');
 scene.fog=new THREE.FogExp2('#91a8b5',.012);
 const camera=new THREE.PerspectiveCamera(65,window.innerWidth/window.innerHeight,.1,350);

 // Fiziksel tabanlı ışık dengesi: yumuşak gökyüzü dolgusu + yönlü güneş.
 const hemi=new THREE.HemisphereLight('#d8edff','#354334',1.15);
 scene.add(hemi);
 const sun=new THREE.DirectionalLight('#ffe0b1',4.0);
 sun.position.set(-35,55,22);
 sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);
 sun.shadow.camera.left=-55;
 sun.shadow.camera.right=55;
 sun.shadow.camera.top=55;
 sun.shadow.camera.bottom=-55;
 sun.shadow.camera.near=.5;
 sun.shadow.camera.far=150;
 sun.shadow.bias=-.00025;
 sun.shadow.normalBias=.025;
 sun.shadow.radius=4;
 scene.add(sun);
 const fill=new THREE.DirectionalLight('#75cfff',.65);
 fill.position.set(25,12,-35);
 scene.add(fill);
 createScene.camera=camera;
 return scene;
}
