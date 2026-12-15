// Quiz system: study sessions (3 questions from the bank) and quest questions.
let QS=null;
function quizStats(id){const total=QUIZ[id].bank.length,done=Object.keys((S.quiz||{})[id]||{}).length;return{done,total,pct:Math.round(done/total*100)}}

// Ask one question. o.right(tries) is called when answered correctly.
function ask(id,item,o,tries=0){const n=NPC[id];
  o.order=o.order||shuffle(item.o.map((t,i)=>[t,i]));
  show(o.head,item.q+(tries?'\n\nHint: '+item.hint:''),o.order.map(([t,i])=>[t,()=>{
    if(i==item.a)return o.right(tries);
    if(!tries)mood(id,-1);ask(id,item,o,tries+1)}]),pics[id].portrait)}

function questAsk(id){const item=QUIZ[id].quest;
  ask(id,item,{head:NPC[id].role+' · Quest',right:()=>{
    if(S.step>0&&STEPS[S.step]==id)advance(id);
    show('Correct!',item.hint+(S.step>=STEPS.length?'\n\n'+TEXT.questDone:''),[['Continue',resume]],pics[id].portrait)}})}

function studyStart(id){S.quiz[id]=S.quiz[id]||{};const bank=QUIZ[id].bank;
  let pool=bank.map((q,i)=>i).filter(i=>!S.quiz[id][i]);const review=!pool.length;
  if(review)pool=bank.map((q,i)=>i);
  QS={id,items:shuffle(pool).slice(0,3),n:0,right:0,review};studyNext()}

function studyNext(){const{id,items,n}=QS;if(n>=items.length)return studyEnd();
  const i=items[n],item=QUIZ[id].bank[i];
  ask(id,item,{head:NPC[id].role+' · Question '+(n+1)+'/'+items.length,right:tries=>{
    let note;
    if(!tries){QS.right++;if(QS.review)note='+4 XP (review)'+gainXp(4);
      else{S.quiz[id][i]=1;note='+10 XP'+gainXp(10)+'\n'+mood(id,3)}}
    else note='+3 XP. You needed a hint, so this question will come back later.'+gainXp(3);
    QS.n++;
    show('Correct!',item.hint+'\n\n'+note,[[QS.n<items.length?'Next question':'Finish',studyNext]],pics[id].portrait)}})}

function studyEnd(){const{id,right,items}=QS,st=quizStats(id);let extra='';
  if(right==items.length&&!QS.review){extra='\nPerfect round! +10 XP'+gainXp(10)+'\n'+mood(id,2)}
  show('Session complete',right+' of '+items.length+' correct on the first try.'+extra+'\n\n'+NPC[id].role+' mastery: '+st.done+'/'+st.total,
    [['Another round',()=>studyStart(id)],['Back',()=>talk(id)],['Goodbye',resume]],pics[id].portrait)}
