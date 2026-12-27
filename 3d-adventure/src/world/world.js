import * as THREE from 'three';
export function createWorld(engine){
 const {scene}=engine;
 const mat=(color,roughness=.8,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const stone=mat('#667987',.82),darkStone=mat('#344b59'),moss=mat('#3c6953'),gold=mat('#dcae63',.32,.7),ground=mat('#344d43',.96),water=mat('#245d72',.22,.3);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,110,1,1),ground);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);
 const grid=new THREE.GridHelper(100,50,'#78918b','#49645c');grid.position.y=-.1;grid.material.transparent=true;grid.material.opacity=.12;scene.add(grid);
 // layered temple courtyard
 for(let i=0;i<8;i++){const x=-35+i*10;const pillar=new THREE.Group();const base=new THREE.Mesh(new THREE.BoxGeometry(2.8,.6,2.8),darkStone);base.position.y=.3;pillar.add(base);const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.85,.98,10,8),stone);shaft.position.y=5.5;shaft.castShadow=true;shaft.receiveShadow=true;pillar.add(shaft);const cap=new THREE.Mesh(new THREE.BoxGeometry(3.1,.65,3.1),gold);cap.position.y=10.7;pillar.add(cap);pillar.position.set(x,0,-22-(i%2)*5);scene.add(pillar);}
 for(let side of [-1,1]){for(let i=0;i<9;i++){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,7,7),mat('#493b2d'));trunk.position.set(side*(24+(i%3)*5),3,-35+i*9);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(3.2,1),moss);crown.position.set(trunk.position.x,7.5,trunk.position.z);crown.castShadow=true;scene.add(crown);}}
 // broken blocks / ruins
 for(let i=0;i<34;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(1.4+Math.random()*2,1+Math.random()*2,1.5+Math.random()*2),i%3?stone:moss);b.position.set((Math.random()-.5)*78,.4+Math.random(),(Math.random()-.5)*78);b.rotation.y=Math.random()*2;b.castShadow=true;b.receiveShadow=true;scene.add(b);}
 // glowing rune stones
 for(let i=0;i<12;i++){const rune=new THREE.Mesh(new THREE.BoxGeometry(.12,1.6,.12),new THREE.MeshBasicMaterial({color:'#64dfff'}));rune.position.set(-30+i*5,.9,-15);scene.add(rune);}
 const crystals=[];
 const crystalMat=new THREE.MeshPhysicalMaterial({color:'#71e5ff',metalness:.18,roughness:.12,transmission:.12,thickness:.5,emissive:'#126c91',emissiveIntensity:.8});
 const spots=[[-17,1.5,8],[18,1.5,2],[-23,1.5,-15],[22,1.5,-26],[0,1.5,-38]];
 for(const [x,y,z] of spots){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.85,0),crystalMat);c.position.set(x,y,z);c.castShadow=true;c.userData.baseY=y;scene.add(c);crystals.push(c);}
 const exit=new THREE.Group();exit.position.set(0,0,-46);const ring=new THREE.Mesh(new THREE.TorusGeometry(3.1,.35,16,64),gold);ring.position.y=3.2;exit.add(ring);const portal=new THREE.Mesh(new THREE.CircleGeometry(2.8,48),new THREE.MeshBasicMaterial({color:'#327a9b',transparent:true,opacity:.38,side:THREE.DoubleSide}));portal.position.y=3.2;exit.add(portal);scene.add(exit);
 const ambient=new THREE.PointLight('#59dfff',45,24);ambient.position.set(0,4,-43);scene.add(ambient);
 const hazards=[];for(let i=0;i<5;i++){const h=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.3,32),water);h.position.set(-24+i*12,.02,-4-(i%2)*12);h.receiveShadow=true;scene.add(h);hazards.push(h);}
 return {crystals,exit,hazards,update(dt,player){for(const c of crystals){if(c.visible){c.rotation.y+=dt*1.3;c.position.y=c.userData.baseY+Math.sin(performance.now()*.002+c.position.x)*.18;}}for(const h of hazards){if(player.position.distanceTo(h.position)<2.1)player.position.set(0,0,10);}}};
}
