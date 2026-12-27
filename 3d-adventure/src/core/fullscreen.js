export function setupFullscreen(){
 async function enter(){try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'});}catch(error){console.info('Fullscreen not available; continuing windowed.',error)}}
 return {enter};
}
