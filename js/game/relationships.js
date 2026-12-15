// Affection + conversation system.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const stageIdx=n=>STAGES.reduce((k,s,i)=>n>=s[0]?i:k,0);
const stage=n=>STAGES[stageIdx(n)][1];
const bondLv=n=>Math.max(0,stageIdx(n)-3);
const signed=n=>(n>0?'+':'')+n;

// Change affection and return a feedback line, e.g. "♥ Arthur +4"
function mood(id,d){const n=NPC[id],a=S.friend[id],s0=stageIdx(a);
  S.friend[id]=clamp(a+d,-100,100);const got=S.friend[id]-a;if(!got)return '';
  let t=(got>0?'♥ ':'▼ ')+n.name+' '+(got>0?'+':'−')+Math.abs(got);
  const s1=stageIdx(S.friend[id]);if(s1!=s0)t+='\n'+(s1>s0?'★ Bond improved: ':'▼ Bond dropped: ')+stage(S.friend[id]);
  return t}
function gainXp(n){const a=1+(S.xp/100|0);S.xp+=n;const b=1+(S.xp/100|0);return b>a?'\n★ Level up! You are now level '+b+'.':''}
function advance(id){S.step++;skipSelfQuestSteps();gainXp(25);mood(id,15);if(S.step>=STEPS.length)S.xp+=100}

const greeting=id=>{const n=NPC[id],a=S.friend[id];return a<=-10?n.cold:n.talk[a<25?0:a<55?1:2]};

// Topics available right now: upset characters only offer "repair" topics.
function topics(id){const a=S.friend[id],low=a<=-10,done=S.convo[id]||{};
  return CONVO[id].filter(c=>!!c.repair==low&&a>=c.min&&(c.repair?done[c.id]!=S.day:!done[c.id]))}

function talk(id){const n=NPC[id];
  if(S.talked[id]!=S.day){S.talked[id]=S.day;if(S.friend[id]>-10)mood(id,2)}
  let line=greeting(id),b=[];const q=STEPS[S.step]==id;
  if(q&&S.step==0){line+='\n\n'+questIntro();b.push(['I’d love to help',()=>{advance(id);resume()}])}
  else{if(q)b.push(['Help out (quest)',()=>questAsk(id)]);
    b.push([S.friend[id]<=-10?'Try to make peace':'Chat',()=>chat(id)]);
    if(S.friend[id]>-25)b.push(['Study session',()=>studyStart(id)])}
  b.push(['Profile',()=>profile(id,()=>talk(id))],['Goodbye',resume]);
  show(n.name+', '+n.role+' · '+stage(S.friend[id]),line,b,pics[id].portrait)}

function interact(id){if(NPC[id])return talk(id);
 const line=id=='me'?'Hi! I’m the new student. I’m still figuring out my place here. Thanks for stopping by.':'Hello! I’m Aressaga, the academy’s architect. I’m always happy to talk about the school’s design.';
 show(characterName(id),line,[['Goodbye',resume]],pics[id].portrait)}

function chat(id){const n=NPC[id],t=topics(id);
  if(!t.length)return show(n.name,S.friend[id]<=-10?TEXT.noTopicsLow:TEXT.noTopics,[['Back',()=>talk(id)]],pics[id].portrait);
  show(n.name,'What would you like to talk about?',[...shuffle(t).slice(0,3).map(c=>[c.title,()=>topic(id,c)]),['Back',()=>talk(id)]],pics[id].portrait)}

function topic(id,c){S.convo[id]=S.convo[id]||{};S.convo[id][c.id]=c.repair?S.day:1;node(id,c,c.start)}
function node(id,c,nd){const n=NPC[id];
  show(n.name,nd.say,nd.choices.map(ch=>[ch.t,()=>pick(id,c,ch)]),pics[id].portrait)}
function pick(id,c,ch){const n=NPC[id],m=mood(id,ch.d);
  show(n.name,ch.r+(m?'\n\n'+m:''),[['Continue',ch.next?()=>node(id,c,ch.next):()=>{S.xp+=3;talk(id)}]],pics[id].portrait)}
