"use strict";

let reviewTab="analysis";
function showReviewTools(tab){
  setReviewTab(tab);
  const sheet=$("review-tools-sheet"),workbench=document.querySelector(".review-workbench");
  if(!sheet.open){
    sheet.append(workbench);
    sheet.showModal();
    $("review-tab-"+reviewTab)?.focus({preventScroll:true});
  }
}
function setReviewTab(tab){
  const frame=reviewData?.deals[reviewDeal]?.frames[reviewFrame];
  reviewTab=["summary","moves","notes"].includes(tab)||tab==="analysis"&&canCompareReview(frame)?tab:"summary";
  document.querySelectorAll("[data-review-tab]").forEach(button=>{
    const selected=button.dataset.reviewTab===reviewTab;
    button.classList.toggle("active",selected);button.setAttribute("aria-selected",String(selected));button.tabIndex=selected?0:-1;
  });
  document.querySelectorAll("[data-review-pane]").forEach(pane=>pane.hidden=pane.dataset.reviewPane!==reviewTab);
}

function arrangeReviewWorkspace(){
  const layout=document.querySelector(".analysis-layout"),engine=$("review-engine");
  if(!layout||!engine)return;
  layout.classList.add("review-workspace");
  const side=document.createElement("aside");side.className="panel review-workbench";
  side.innerHTML=`<div class="review-workbench-tabs" role="tablist" aria-label="${t("Review tools")}">${[["analysis","Compare cards"],["summary","Key decisions"],["moves","Move list"],["notes","My notes"]].map(([id,label])=>`<button type="button" role="tab" id="review-tab-${id}" data-review-tab="${id}" aria-controls="review-pane-${id}">${t(label)}</button>`).join("")}</div>${["summary","analysis","moves","notes"].map(id=>`<section id="review-pane-${id}" class="review-workbench-pane" data-review-pane="${id}" role="tabpanel" aria-labelledby="review-tab-${id}"></section>`).join("")}`;
  layout.append(side);
  $("review-overview").onclick=()=>{
    $("review-overview").closest("details").open=false;
    showReviewTools("summary");
  };
  const sheet=document.createElement("dialog");
  sheet.id="review-tools-sheet";
  sheet.innerHTML=`<div class="dialog-heading"><h2>${t("Review tools")}</h2><button type="button" class="close-button" aria-label="${t("Close")}">×</button></div>`;
  layout.append(sheet);
  sheet.querySelector(".close-button").onclick=()=>sheet.close();
  sheet.addEventListener("close",()=>{
    if(layout.isConnected)layout.append(side);
  });
  const table=$("review-table"),hand=document.querySelector(".analysis-hand-panel");
  if(table&&hand){table.append(hand);$("review-hand").style.setProperty("--hand-count",Math.max(1,$("review-hand").children.length));}
  const timeline=document.querySelector(".analysis-timeline");
  if(timeline){
    const nextOwn=document.createElement("button");nextOwn.type="button";
    nextOwn.id="review-next-decision";nextOwn.className="button secondary";
    nextOwn.textContent=t("Your next decision")+" →";
    const decision=adjacentReviewDecision(false);
    nextOwn.hidden=!decision||!canCompareReview(reviewData.deals[reviewDeal].frames[reviewFrame]);
    nextOwn.onclick=()=>jumpToDecision(decision);
    const heading=timeline.querySelector(".analysis-timeline-heading");
    heading.prepend(nextOwn);
    timeline.prepend(timeline.querySelector(".review-controls"));
  }
  $("review-pane-summary").append($("review-coach"));
  $("review-pane-analysis").append(engine);
  const moves=document.querySelector(".analysis-all-moves");
  moves.open=true;$("review-pane-moves").append($("review-step"),moves);
  const publicInfo=document.querySelector(".analysis-public");
  const publicScore=document.querySelector(".analysis-public-summary");
  if(publicScore)$("review-pane-moves").prepend(publicScore);
  if(publicInfo)$("review-pane-moves").append(publicInfo);
  const notes=$("review-notes");notes.open=true;$("review-pane-notes").append(notes);
  $("review-tab-analysis").hidden=!canCompareReview(reviewData.deals[reviewDeal].frames[reviewFrame]);
  side.querySelectorAll("[data-review-tab]").forEach(button=>button.onclick=()=>setReviewTab(button.dataset.reviewTab));
  if(typeof bindTabKeyboard==="function")bindTabKeyboard(side,"data-review-tab",setReviewTab);
  setReviewTab(reviewTab);
}

window.addEventListener("keydown",event=>{
  if(typeof currentView==="undefined"||currentView!=="review"||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.defaultPrevented||event.target.closest("input,textarea,select,[contenteditable=true],dialog,[role=tab]"))return;
  const id=event.key==="ArrowLeft"?"review-prev":event.key==="ArrowRight"?"review-next":null;
  if(id&&$(id)&&!$(id).disabled){event.preventDefault();$(id).click();}
});
