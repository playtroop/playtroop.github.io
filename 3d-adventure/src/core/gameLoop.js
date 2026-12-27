export function createGameLoop({update=()=>{},render=()=>{},maxDelta=.05,onError=()=>{}}={}){
 let rafId=0,running=false,lastTime=null;
 function frame(now){
  if(!running)return;
  const dt=lastTime===null?0:Math.min(Math.max((now-lastTime)/1000,0),maxDelta);
  lastTime=now;
  try{update(dt,now);render(now,dt);}catch(error){stop();onError(error);return;}
  rafId=requestAnimationFrame(frame);
 }
 function start(){if(running)return;running=true;lastTime=null;rafId=requestAnimationFrame(frame);}
 function stop(){running=false;if(rafId)cancelAnimationFrame(rafId);rafId=0;lastTime=null;}
 function resetClock(){lastTime=null;}
 document.addEventListener('visibilitychange',resetClock);
 return {start,stop,resetClock,get running(){return running},destroy(){stop();document.removeEventListener('visibilitychange',resetClock);}};
}
