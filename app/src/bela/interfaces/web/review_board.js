"use strict";

// Translate saved positions and engine assessments into the React replay.
function renderAnalysisBoard(){
  if(!reviewData)return;
  const deal=reviewData.deals[reviewDeal],frames=deal.frames;
  reviewFrame=Math.max(0,Math.min(reviewFrame,frames.length-1));
  const frame=frames[reviewFrame];
  const comparison=!!canCompareReview(frame);
  const jump=adjacentReviewDecision(!comparison);
  const assessments=frames.map(move=>coachAssessment(move,coachRecord(move,deal)));
  const current=assessments[reviewFrame];
  BelaUI.review({
    deck:currentDeck(),data:reviewData,saved:state.saved,dealIndex:reviewDeal,index:reviewFrame,comparison,jump,
    quality:current&&{kind:current.kind,label:coachLabel(current)},
    critical:frames.filter((_,i)=>assessments[i].kind==="opportunity").map(move=>move.trick_number),
    label:cardLabel,describe:friendlyEvent,choose:code=>openReviewVariation(frame,code),
    live:()=>switchView("table"),open:loadReview,decision:()=>jumpToDecision(jump),
    go:index=>reviewNavigate(()=>reviewFrame=index),
    deal:index=>reviewNavigate(()=>{reviewDeal=index;reviewFrame=0;})
  });
  if(frame){wireReviewNote();renderReviewEngine();}
  renderReviewCoach();
}
