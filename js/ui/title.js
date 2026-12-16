// Title screen with the logo, shown before the game starts.
function menu(){$('modal').classList.remove('talk');run=false;started=false;keys={};$('hud').hidden=true;$('modal').hidden=true;$('title').hidden=false;
  const d=load();$('t-cont').disabled=!d;(d?$('t-cont'):$('t-new')).focus()}
$('t-new').onclick=()=>{$('title').hidden=true;choose()};
$('t-cont').onclick=()=>{const d=load();if(d){$('title').hidden=true;begin(d)}};
$('t-how').onclick=()=>show('How to Play',TEXT.controls+'\nF: talk or read · J: journal · C: people · K: Japanese · Esc: pause',[['Back',()=>$('modal').hidden=true]]);
