export function setupFullscreen(onChange=()=>{}){
 const root=document.documentElement;
 const isActive=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement);
 async function enter(){
  if(isActive())return true;
  const request=root.requestFullscreen||root.webkitRequestFullscreen;
  if(!request)return false;
  try{
   const result=request.call(root,{navigationUI:'hide'});
   if(result&&typeof result.then==='function')await result;
   return isActive();
  }catch(_error){return false;}
 }
 function exit(){
  const exitFn=document.exitFullscreen||document.webkitExitFullscreen;
  if(isActive()&&exitFn){try{const result=exitFn.call(document);if(result&&typeof result.catch==='function')result.catch(()=>{});}catch(_error){}}
 }
 const changed=()=>onChange(isActive());
 document.addEventListener('fullscreenchange',changed);
 document.addEventListener('webkitfullscreenchange',changed);
 return {enter,exit,isActive,destroy(){document.removeEventListener('fullscreenchange',changed);document.removeEventListener('webkitfullscreenchange',changed);}};
}
