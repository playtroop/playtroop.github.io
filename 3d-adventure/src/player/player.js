import * as THREE from 'three';
export function createPlayer(engine,world){
 const {scene,camera}=engine;
 const group=new THREE.Group();group.position.set(0,0,8);scene.add(group);
 const bodyMat=new THREE.MeshStandardMaterial({color:'#e9edf2',metalness:.12,roughness:.38});
 const accent=new THREE.MeshStandardMaterial({color:'#ff895b',metalness:.35,roughness:.28,emissive:'#682412',emissiveIntensity:.35});
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,6,12),bodyMat);body.position.y=1.05;body.castShadow=true;group.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.32,20,16),new THREE.MeshStandardMaterial({color:'#d5a47c',roughness:.72}));head.position.y=1.95;head.castShadow=true;group.add(head);
 const pack=new THREE.Mesh(new THREE.BoxGeometry(.65,.75,.25),accent);pack.position.set(0,1.1,-.43);pack.castShadow=true;group.add(pack);
 let vy=0,onGround=true,yaw=0,pitch=-.12;
 const ray=new THREE.Raycaster();
 const target=new THREE.Vector3(),desired=new THREE.Vector3(),direction=new THREE.Vector3();
 const cameraDistance=9,minCameraDistance=3.1;
 const cameraBlockers=world.cameraBlockers||[];
 function update(dt,input){
  const [lx,ly]=input.consumeLook();
  yaw-=lx;pitch=THREE.MathUtils.clamp(pitch-ly,-.72,.35);
  const forward=input.forward,strafe=input.strafe;
  const dir=new THREE.Vector3(strafe,0,-forward);
  if(dir.lengthSq()>1)dir.normalize();
  dir.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
  group.position.addScaledVector(dir,6.2*dt);
  if(dir.lengthSq()>.01)group.rotation.y=Math.atan2(dir.x,dir.z);
  if(input.jump&&onGround){vy=7.5;onGround=false}
  vy-=18*dt;group.position.y+=vy*dt;
  if(group.position.y<0){group.position.y=0;vy=0;onGround=true}
  group.position.x=THREE.MathUtils.clamp(group.position.x,-39,39);
  group.position.z=THREE.MathUtils.clamp(group.position.z,-50,30);

  target.set(group.position.x,group.position.y+2.05,group.position.z);
  const horizontal=Math.cos(pitch)*cameraDistance;
  desired.set(target.x+Math.sin(yaw)*horizontal,target.y+4.2+Math.sin(pitch)*cameraDistance,target.z+Math.cos(yaw)*horizontal);
  direction.copy(desired).sub(target);
  const wantedDistance=direction.length();
  direction.normalize();
  let safeDistance=wantedDistance;
  if(cameraBlockers.length){
   ray.set(target,direction);ray.far=wantedDistance;
   const hits=ray.intersectObjects(cameraBlockers,true);
   if(hits.length)safeDistance=Math.max(minCameraDistance,hits[0].distance-.32);
  }
  const cameraGoal=target.clone().addScaledVector(direction,Math.max(minCameraDistance,safeDistance));
  camera.position.lerp(cameraGoal,1-Math.exp(-8*dt));
  camera.lookAt(target);
  body.rotation.z=THREE.MathUtils.lerp(body.rotation.z,-dir.x*.12,dt*7);
 }
 return Object.assign(group,{update});
}
