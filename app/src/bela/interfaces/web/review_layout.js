"use strict";

window.addEventListener("keydown",event=>{
  if(typeof currentView==="undefined"||currentView!=="review"||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.defaultPrevented||event.target.closest("input,textarea,select,[contenteditable=true],dialog,[role=tab]"))return;
  const id=event.key==="ArrowLeft"?"review-prev":event.key==="ArrowRight"?"review-next":null;
  if(id&&$(id)&&!$(id).disabled){event.preventDefault();$(id).click();}
});
