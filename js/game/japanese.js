// Japanese study mode: hub, flashcards, quizzes and daily review. Earns player XP.
const JPIDX={};JP.cats.forEach(c=>c.units.forEach(u=>u.items.forEach(it=>JPIDX[it.id]={cat:c,unit:u,item:it})));
const jpAll=()=>Object.values(JPIDX);
const jbox=id=>(S.jp.box[id]||0);
const jpMastered=()=>jpAll().filter(e=>jbox(e.item.id)>=3).length;
const unitStat=u=>{const n=u.items.length,pts=u.items.reduce((s,i)=>s+Math.min(3,jbox(i.id)),0);return{m:u.items.filter(i=>jbox(i.id)>=3).length,n,pct:Math.round(pts/(3*n)*100)}};
const catStat=c=>{const s=c.units.map(unitStat);const m=s.reduce((a,x)=>a+x.m,0),n=s.reduce((a,x)=>a+x.n,0);return{m,n,pct:Math.round(c.units.reduce((a,u)=>a+u.items.reduce((p,i)=>p+Math.min(3,jbox(i.id)),0),0)/(3*n)*100)}};
const jpRank=()=>{const m=jpMastered();let k=0;JP_RANKS.forEach((r,i)=>{if(m>=r[0])k=i});return{i:k,r:JP_RANKS[k],next:JP_RANKS[k+1]}};
const jpSpeak=t=>{try{const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
const spoken=it=>it.a?it.jp.replace('___',it.a):it.jp.replace('〜','');
const romShown=()=>S.jp.romaji;

function jpPanel(title,build,btns){run=false;keys={};const b=$('box');b.innerHTML='';b.className='jp';
  const h=el('h2','',title);b.append(h);build(b);
  for(const[t,f,c]of btns){const e=el('button',c||'',t);e.onclick=f;b.append(e)}$('modal').hidden=false;b.scrollTop=0}
const jbar=(p,cls)=>meter(p,cls||'jpbar');
function tile(it){const t=el('div','tile b'+Math.min(3,jbox(it.id)));t.append(el('div','tj',it.a?'＿ '+it.a:it.jp));
  if(it.rom&&!it.a&&it.jp.length<4)t.append(el('div','tr',it.rom));else if(it.en)t.append(el('div','tr',it.en));return t}

function japaneseHub(){const r=jpRank(),m=jpMastered(),tot=jpAll().length,J=S.jp,acc=J.total?Math.round(J.right/J.total*100):0;
  jpPanel('日本語 · Japanese',b=>{
    const top=el('div','jtop');top.append(el('div','kanji',r.r[1]));const d=el('div');
    d.append(el('div','rank',r.r[2]+(r.next?'  →  next: '+r.next[2]+' at '+r.next[0]+' mastered':'  (max rank!)')),jbar(r.next?Math.round((m-r.r[0])/(r.next[0]-r.r[0])*100):100,'jpbar'),el('div','sub',m+' of '+tot+' items mastered'));
    top.append(d);b.append(top);
    b.append(el('div','jstats','Sessions '+J.sessions+'  ·  Accuracy '+acc+'%  ·  Japanese XP '+J.xp));
    JP.cats.forEach(c=>{const s=catStat(c),card=el('div','jcard'),l=el('div','jl'),x=el('div','jx');
      l.append(el('div','cj',c.jp));x.append(el('div','cn',c.name+'  '+s.m+'/'+s.n),el('div','sub',c.blurb),jbar(s.pct));
      card.append(l,x);card.onclick=()=>jpCat(c);b.append(card)})},
    [['Daily review',jpReview,'go'],['Romaji: '+(J.romaji?'ON':'OFF'),()=>{J.romaji=!J.romaji;japaneseHub()}],['Close',resume]])}

function jpCat(c){jpPanel(c.jp+' · '+c.name,b=>{b.append(el('p','sub',c.blurb+' Pick a lesson.'));
    c.units.forEach(u=>{const s=unitStat(u),card=el('div','jcard'),l=el('div','jl'),x=el('div','jx');
      l.append(el('div','cj',u.jp));x.append(el('div','cn',u.name+'  '+s.m+'/'+s.n),jbar(s.pct));card.append(l,x);card.onclick=()=>jpUnit(c,u);b.append(card)})},
    [['Back',japaneseHub],['Close',resume]])}

function jpUnit(c,u){const s=unitStat(u);
  jpPanel(u.jp+' · '+u.name,b=>{b.append(el('div','sub',s.m+' of '+s.n+' mastered · tiles turn green as you master them'));
    const g=el('div','tiles');u.items.forEach(i=>g.append(tile(i)));b.append(g)},
    [['Learn (flashcards)',()=>jpLearn(c,u,0)],['Quiz  (+XP)',()=>jpQuiz(u.items.map(i=>({cat:c,unit:u,item:i})),{title:u.name,back:()=>jpUnit(c,u)}),'go'],['Back',()=>jpCat(c)],['Close',resume]])}

function jpLearn(c,u,i){const it=u.items[i];let note='';
  if(!S.jp.seen[it.id]){S.jp.seen[it.id]=1;note=gainXp(1);S.jp.xp+=1}
  jpPanel(u.name+' · '+(i+1)+'/'+u.items.length,b=>{
    const card=el('div','flash');card.append(el('div','fj'+(it.jp.length>4?' small':''),it.jp));
    if(romShown()||c.kind=='kana')card.append(el('div','fr',it.rom));
    if(it.en)card.append(el('div','fe',it.en));
    if(c.kind=='kana')card.append(el('div','fe','Sounds like: “'+it.rom+'”'));
    b.append(card);const sp=el('button','spk','🔊 Listen');sp.onclick=()=>jpSpeak(spoken(it));b.append(sp);
    if(note)b.append(el('div','sub','+1 XP for a new card'+note))},
    [[i<u.items.length-1?'Next ▶':'Finish → Quiz',i<u.items.length-1?()=>jpLearn(c,u,i+1):()=>jpQuiz(u.items.map(x=>({cat:c,unit:u,item:x})),{title:u.name,back:()=>jpUnit(c,u)}),'go'],
     ...(i?[['◀ Previous',()=>jpLearn(c,u,i-1)]]:[]),['Back to lesson',()=>jpUnit(c,u)]])}

// ---- quiz -------------------------------------------------------------
let JQ=null;
function jpReview(){const seen=jpAll().filter(e=>S.jp.seen[e.item.id]||jbox(e.item.id)>0);
  if(!seen.length)return jpPanel('Daily review',b=>b.append(el('p','','Nothing to review yet. Open a lesson, learn a few cards, then come back!')),[['Back',japaneseHub],['Close',resume]]);
  const pick=seen.sort((a,b)=>jbox(a.item.id)-jbox(b.item.id)||Math.random()-.5).slice(0,10);
  jpQuiz(pick,{title:'Daily review',back:japaneseHub})}

function jpQuiz(entries,o){const list=shuffle(entries).sort((a,b)=>jbox(a.item.id)-jbox(b.item.id)+(Math.random()-.5)*1.5).slice(0,8);
  o.pool=o.pool||entries;JQ={q:list,i:0,n:list.length,right:0,xp:0,mast:0,o,retry:new Set()};jpAsk()}

function jpMake(e){const{cat,unit,item}=e,pool=unit.items.concat(cat.units.flatMap(u=>u.items));
  const show=x=>cat.kind=='word'&&romShown()?x.jp+'  ('+x.rom+')':x.jp;
  const fwd=Math.random()<.5;let prompt,ask,right,txt;
  if(cat.kind=='fill'){prompt=item.jp;ask=item.en;right=item.a;txt=x=>x;const opts=item.o;return{prompt,ask:'Which particle fits?  ('+ask+')',right,opts:shuffle(opts),big:false,grid:true}}
  if(cat.kind=='kana'){if(fwd){prompt=item.jp;ask='Which sound is this?';right=item.rom;txt=x=>x.rom}else{prompt=item.rom;ask='Which character is this?';right=item.jp;txt=x=>x.jp}}
  else{if(fwd){prompt=item.jp+(romShown()?'\n'+item.rom:'');ask='What does it mean?';right=item.en;txt=x=>x.en}else{prompt=item.en;ask='How do you say it in Japanese?';right=show(item);txt=show}}
  const seen=new Set([right]),d=[];for(const x of shuffle(pool)){const t=txt(x);if(!seen.has(t)){seen.add(t);d.push(t)}if(d.length==3)break}
  return{prompt,ask,right,opts:shuffle([right,...d]),big:cat.kind=='kana'||!fwd&&false,grid:cat.kind=='kana'||cat.kind=='fill'}}

function jpAsk(){const e=JQ.q[JQ.i],m=jpMake(e),retry=JQ.retry.has(e.item.id);
  jpPanel(JQ.o.title+' · '+(JQ.i+1)+'/'+JQ.n,b=>{
    b.append(jbar(Math.round(JQ.i/JQ.n*100),'jpbar'));
    const p=el('div','jq'+(m.prompt.length>6||e.cat.kind=='fill'?' small':''),m.prompt);b.append(p,el('div','jask',m.ask));
    if(e.cat.kind=='kana'&&m.right==e.item.rom){const sp=el('button','spk','🔊');sp.onclick=()=>jpSpeak(e.item.jp);b.append(sp)}
    const g=el('div',m.grid?'opts grid':'opts');m.opts.forEach(t=>{const bt=el('button','jopt'+(/[ぁ-ヿ]/.test(t)&&t.length<3?' kj':''),t);bt.onclick=()=>jpAnswer(e,m,t==m.right,retry);g.append(bt)});b.append(g)},
    [['Quit',()=>JQ.o.back()]])}

function jpAnswer(e,m,ok,retry){const id=e.item.id,J=S.jp;let note='',first=!retry;
  if(first){J.total++;if(ok){J.right++;S.jp.box[id]=Math.min(3,jbox(id)+1);const x=5;J.xp+=x;JQ.xp+=x;note='+'+x+' XP'+gainXp(x);JQ.right++;if(jbox(id)==3){JQ.mast++;note+='\n★ Mastered!'}}
    else{S.jp.box[id]=Math.max(0,jbox(id)-1);JQ.retry.add(id);JQ.q.push(e);JQ.n++}}
  else if(ok){J.xp+=2;JQ.xp+=2;note='+2 XP'+gainXp(2)}
  else{JQ.retry.add(id);JQ.q.push(e);JQ.n++}
  const it=e.item;
  jpPanel(ok?'Correct! 正解':'Not quite…  もう一度',b=>{
    const c=el('div','flash');c.append(el('div','fj'+(it.jp.length>4?' small':''),it.a?spoken(it):it.jp));
    if(romShown()||e.cat.kind=='kana')c.append(el('div','fr',it.rom));if(it.en)c.append(el('div','fe',it.en));b.append(c);
    if(!ok)b.append(el('div','jwrong','Answer: '+m.right+'   (it will come back)'));
    const sp=el('button','spk','🔊 Listen');sp.onclick=()=>jpSpeak(spoken(it));b.append(sp);
    if(note)b.append(el('div','sub',note))},
    [[JQ.i+1<JQ.n?'Next ▶':'Finish',()=>{JQ.i++;JQ.i<JQ.n?jpAsk():jpEnd()},'go']])}

function jpEnd(){const J=S.jp;J.sessions++;const pct=JQ.right/Math.max(1,JQ.right+JQ.retry.size)*100;let bonus='';
  if(pct>=80){J.xp+=10;bonus='\nGreat session! +10 XP'+gainXp(10);JQ.xp+=10}
  const{right,xp,mast,o}=JQ,n=JQ.q.length-JQ.retry.size,r=jpRank();
  jpPanel('Session complete · 終わり',b=>{
    b.append(el('div','flash',''));b.lastChild.append(el('div','fj','よくできました'),el('div','fe','Well done!'));
    b.append(el('p','',right+' answered right the first time · '+JQ.retry.size+' to practise\nJapanese XP earned: +'+xp+(mast?'\nNewly mastered: '+mast:'')+bonus+'\nRank: '+r.r[1]+' '+r.r[2]+' · '+jpMastered()+' items mastered'))},
    [['Again',()=>jpQuiz(o.pool,o),'go'],['Back',o.back],['Close',resume]])}
