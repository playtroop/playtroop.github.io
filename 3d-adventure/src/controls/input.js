export function createInput(canvas){
 const state={joyForward:0,joyStrafe:0,keyboardForward:0,keyboardStrafe:0,jump:false,lookX:0,lookY:0,interact:false};
 const down=new Set();
 let joyId=null,lookId=null,interactQueued=false,lastX=0,lastY=0;
 const isTouch=matchMedia('(hover:none)').matches||navigator.maxTouchPoints>0;
 window.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(e.code==='KeyE'&&!e.repeat)interactQueued=true;
  down.add(e.code);
 });
 window.addEventListener('keyup',e=>down.delete(e.code));
 const joy=document.querySelector('#joystick');
 const stick=document.querySelector('#stick');
 const look=document.querySelector('#lookArea');
 if(!isTouch){
  canvas.addEventListener('click',()=>{if(document.pointerLockElement!==canvas)canvas.requestPointerLock?.()});
  document.addEventListener('mousemove',e=>{
   if(document.pointerLockElement===canvas){state.lookX+=e.movementX*.0025;state.lookY+=e.movementY*.002;}
  });
 }
 if(joy){
  joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);moveJoy(e)});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveJoy(e)});
  const end=e=>{if(e.pointerId===joyId){joyId=null;state.joyForward=state.joyStrafe=0;stick.style.transform='translate(0,0)'}};
  joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
 }
 function moveJoy(e){
  const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,len=Math.hypot(dx,dy),s=Math.min(1,max/Math.max(1,len));
  const x=dx*s,y=dy*s;stick.style.transform='translate('+x+'px,'+y+'px)';
  state.joyStrafe=x/max;state.joyForward=-y/max;
 }
 if(look){
  look.addEventListener('pointerdown',e=>{lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;look.setPointerCapture(lookId)});
  look.addEventListener('pointermove',e=>{if(e.pointerId===lookId){state.lookX+=(e.clientX-lastX)*.006;state.lookY+=(e.clientY-lastY)*.004;lastX=e.clientX;lastY=e.clientY}});
  const end=e=>{if(e.pointerId===lookId)lookId=null};
  look.addEventListener('pointerup',end);look.addEventListener('pointercancel',end);
 }
 const jump=document.querySelector('#jump');
 if(jump){
  jump.addEventListener('pointerdown',e=>{e.preventDefault();try{jump.setPointerCapture(e.pointerId)}catch{}state.jump=true});
  const release=()=>state.jump=false;
  jump.addEventListener('pointerup',release);jump.addEventListener('pointercancel',release);jump.addEventListener('lostpointercapture',release);
 }
 const interact=document.querySelector('#interact');
 if(interact)interact.addEventListener('pointerdown',e=>{e.preventDefault();interactQueued=true});
 return {
  isTouch,
  activate(){if(!isTouch)canvas.requestPointerLock?.()},
  update(){
   state.keyboardForward=(down.has('KeyW')||down.has('ArrowUp')?1:0)-(down.has('KeyS')||down.has('ArrowDown')?1:0);
   state.keyboardStrafe=(down.has('KeyD')||down.has('ArrowRight')?1:0)-(down.has('KeyA')||down.has('ArrowLeft')?1:0);
  },
  get forward(){return Math.max(-1,Math.min(1,state.joyForward+state.keyboardForward))},
  get strafe(){return Math.max(-1,Math.min(1,state.joyStrafe+state.keyboardStrafe))},
  get jump(){return state.jump||down.has('Space')},
  consumeInteract(){const value=interactQueued;interactQueued=false;return value},
  consumeLook(){const v=[state.lookX,state.lookY];state.lookX=state.lookY=0;return v;}
 };
}
