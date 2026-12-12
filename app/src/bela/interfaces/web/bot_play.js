"use strict";

let botTimer=null,botPaused=false;
const botMode=()=>state.mode==="bots";
const botContext=()=>({expected_id:state.bot?.id??null,expected_revision:state.bot?.revision??0});
async function botAction(route,payload={},onAccepted){
  if(busy)return;
  clearTimeout(botTimer);setBusy(true);
  try{
    state=await request(route,{...botContext(),...payload});
    if(route==="/api/bot/new")showEntry=false;
    onAccepted?.();
  }catch(error){botPaused=true;showError(error.message);throw error;}
  finally{setBusy(false);}
  selectedPlay=null;$("error-banner").hidden=true;
  try{render();}
  catch(error){
    botPaused=true;
    if(!onAccepted)throw error;
    console.error(error);
    showError(t("Your match was saved. Resume it to return to the table."));
    $("resume-saved").hidden=false;
  }
  finally{scheduleBotTurn();}
}

function scheduleBotTurn(){
  clearTimeout(botTimer);
  const m=state.match,b=state.bot;
  if(!botMode()||!b||busy||botPaused||currentView!=="table"||showEntry||$("table-inspector-sheet")?.open||b.declarations_pending||$("declarations-dialog")?.open||$("app-settings")?.open)return;
  if(b.calling){
    if(b.calling_player!==0)botTimer=setTimeout(()=>botAction("/api/bot/step").catch(()=>{}),b.caller!==null?2300:1400);
    return;
  }
  if(b.awaiting_trick||m?.phase==="playing"&&m.next_player!==0){
    botTimer=setTimeout(()=>botAction("/api/bot/step").catch(()=>{}),b.awaiting_trick?1600:650);
  }
}

function openBotSetup(){
  $("bot-name").value=t("Practice match");$("bot-dialog").showModal();
}

function renderBotMode(){
  document.body.classList.toggle("bot-mode",botMode());
  document.querySelectorAll("[data-game-mode]").forEach(button=>{
    const active=button.dataset.gameMode===(state.mode||"manual");
    button.setAttribute("aria-pressed",String(active));button.classList.toggle("active",active);
  });
  const panel=$("bot-controls");panel.hidden=!botMode();
  if(!botMode()){
    const enabled=adviceOwnTurn()&&!showEntry;
    panel.hidden=!enabled;
    BelaUI.manualAdvice(enabled);
    scheduleBotTurn();syncBotAdvice();return;
  }
  $("edit-setup").hidden=true;$("undo").hidden=true;$("insert-first").disabled=true;
  const b=state.bot,m=state.match,deck=currentDeck();
  if(!b){
    BelaUI.bots(null);
    $("turn-message").textContent="";
  }else if(b.calling){
    const callingHand=sortedCards(new Set(b.hand));
    BelaUI.auction({deck,bot:b,paused:botPaused,toggle:()=>{botPaused=!botPaused;render();},
      call:action(suit=>botAction("/api/bot/call",{suit})),compare:action(()=>compareBotTrump(b))});
    $("match-name").textContent=b.name;
    $("phase-badge").textContent=t("Trump calling");
    $("hand-count").textContent=`${callingHand.length} / 8`;
    $("hand-note").textContent=t("Your final two cards stay hidden until trump is called.");
    BelaUI.hand({deck,cards:callingHand,legal:[],canPlay:false,bots:true,hidden:2,empty:"",pick:()=>{}});
    $("turn-message").textContent=b.caller!==null?t("Trump called"):
      b.calling_player===0?t(b.forced?"Dealer must call":"Choose trump or pass"):seatName(b.calling_player,0)+" · "+t("Calling now");
  }else{
    const ended=m.phase!=="playing";
    if(!b.declarations_pending)BelaUI.bots({deck,bot:b,match:m,playing:!ended});
    if(b.awaiting_trick){
      const last=m.completed_tricks.at(-1);
      $("turn-message").textContent=t("Trick winner")+": "+seatName(last.winner,0)+" · "+last.points+" "+t("card points");
    }else if(!ended)$("turn-message").textContent=t(m.next_player===0?"Your turn. Click a legal card in your hand.":botPaused?"Bots are paused.":"A bot is choosing its card…");
    if(b.declarations_pending){
      $("phase-badge").textContent=t("Declarations");
      $("turn-message").textContent=t("Review declarations, then confirm to start play.");
      BelaUI.confirm({deck,bot:b,match:m},action(()=>botAction("/api/bot/step")));
    }
  }
  $("next-deal").hidden=true;
  $("bot-show-declarations")?.remove();
  if(!b?.calling&&b?.declarations){
    $("table-contract").insertAdjacentHTML("beforeend",`<button id="bot-show-declarations" class="button secondary" type="button">${t("Show declarations")}</button>`);
    $("bot-show-declarations").onclick=()=>{
      clearTimeout(botTimer);renderDeclarationsDialog();$("declarations-dialog").showModal();
    };
  }
  if($("declarations-dialog").open)renderDeclarationsDialog();
  $("my-hand").style.setProperty("--hand-count",Math.max(1,$("my-hand").children.length));
  scheduleBotTurn();
  syncBotAdvice();

}

async function compareBotTrump(b){
  showLiveDetails(t("Trump advice"),'<div class="bot-trump-results" role="status"></div>');
  const dialog=$("live-details-dialog"),target=dialog.querySelector(".bot-trump-results");
  target.textContent=t("Comparing calls and pass…");
  try{
    const response=await fetch("/api/trump",{method:"POST",
      headers:{"Content-Type":"application/json","Accept-Language":language},
      body:JSON.stringify({player:0,dealer:b.dealer,passes:b.passes,hand:b.hand,method:"monte_carlo_call_v1",
        config:{samples:128,seconds:4,seed:42,condition_on_passes:false}})});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||t("Request failed."));
    if(dialog.open&&target.isConnected)renderTrumpResult(target,result);
  }catch(error){if(target.isConnected)target.textContent=error.message;}
}

function renderDeclarationsDialog(){
  if(!state.bot?.declarations||!state.match)return;
  BelaUI.declarations({deck:currentDeck(),bot:state.bot,match:state.match});
}

function initBotPlay(){
  $("declarations-dialog").addEventListener("close",scheduleBotTurn);
  document.querySelectorAll("[data-game-mode]").forEach(button=>button.onclick=action(async()=>{
    if(busy)return;
    clearTimeout(botTimer);botPaused=false;
    await mutate("/api/mode",{mode:button.dataset.gameMode},t("Game mode changed."));
  }));
  $("bot-form").onsubmit=action(async event=>{
    event.preventDefault();botPaused=false;
    await botAction("/api/bot/new",{name:$("bot-name").value,profile:$("bot-profile").value},()=>$("bot-dialog").close());
  });
}

function showLiveDetails(title,content){
  let dialog=$("live-details-dialog");
  if(!dialog){dialog=document.createElement("dialog");dialog.id="live-details-dialog";document.body.append(dialog);}
  dialog.innerHTML=`<div class="dialog-heading"><h2>${escapeHtml(title)}</h2><button type="button" class="close-button" aria-label="${t("Close")}">×</button></div><div class="live-details-content">${content}</div>`;
  dialog.querySelector(".close-button").onclick=()=>dialog.close();dialog.showModal();
}
