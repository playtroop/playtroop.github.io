export function createInput(canvas){
 const state={forward:0,strafe:0,jump:false,lookX:0,lookY:0};
 const down=new Set();let joyId=null,lookId=null,lastX=0,lastY=0;
 const isTouch=matchMedia('(hover:none)').matches||navigator.maxTouchPoints>0;
 window.addEventListener('keydown',e=>{down.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
 window.addEventListener('keyup',e=>down.delete(e.code));
 const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick'),look=document.querySelector('#lookArea');
 if(joy){
  joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);moveJoy(e)});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveJoy(e)});
  const end=e=>{if(e.pointerId===joyId){joyId=null;state.forward=state.strafe=0;stick.style.transform='translate(0,0)'}};
  joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
 }
 function moveJoy(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,len=Math.hypot(dx,dy),s=Math.min(1,max/Math.max(1,len));const x=dx*s,y=dy*s;stick.style.transform='translate('+x+'px,'+y+'px)';state.strafe=x/max;state.forward=-y/max;}
 if(look){look.addEventListener('pointerdown',e=>{lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;look.setPointerCapture(lookId)});look.addEventListener('pointermove',e=>{if(e.pointerId===lookId){state.lookX+=(e.clientX-lastX)*.006;state.lookY+=(e.clientY-lastY)*.004;lastX=e.clientX;lastY=e.clientY}});const end=e=>{if(e.pointerId===lookId)lookId=null};look.addEventListener('pointerup',end);look.addEventListener('pointercancel',end)}
 document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();state.jump=true});document.querySelector('#jump').addEventListener('pointerup',()=>state.jump=false);document.querySelector('#jump').addEventListener('pointercancel',()=>state.jump=false);
 return {isTouch,update(){state.forward=Math.max(-1,Math.min(1,state.forward+(down.has('KeyW')||down.has('ArrowUp')?1:0)-(down.has('KeyS')||down.has('ArrowDown')?1:0)));state.strafe=Math.max(-1,Math.min(1,state.strafe+(down.has('KeyD')||down.has('ArrowRight')?1:0)-(down.has('KeyA')||down.has('ArrowLeft')?1:0)));state.jump=state.jump||down.has('Space');},get forward(){return state.forward},get strafe(){return state.strafe},get jump(){return state.jump},consumeLook(){const v=[state.lookX,state.lookY];state.lookX=state.lookY=0;return v;}};
}
