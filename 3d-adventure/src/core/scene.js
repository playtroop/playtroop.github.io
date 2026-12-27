import * as THREE from 'three';
export function createScene(){
 const scene=new THREE.Scene();
 scene.background=new THREE.Color('#91a8b5');
 scene.fog=new THREE.FogExp2('#91a8b5',.012);
 const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,350);
 camera.position.set(0,5,11);
 const hemi=new THREE.HemisphereLight('#d8edff','#354334',2.1);scene.add(hemi);
 const sun=new THREE.DirectionalLight('#ffe0b1',3.2);sun.position.set(-35,55,22);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;sun.shadow.bias=-.00025;sun.shadow.normalBias=.025;scene.add(sun);
 const fill=new THREE.DirectionalLight('#75cfff',.8);fill.position.set(25,12,-35);scene.add(fill);
 createScene.camera=camera;
 return scene;
}
