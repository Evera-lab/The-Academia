// Character UI: Journal (player profile), Characters roster, and character profile cards.
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const face=(id,cls)=>{const i=new Image();i.src=pics[id].portrait.toDataURL();i.className=cls||'pf';return i};
const tags=l=>{const d=el('div','tags');l.forEach(t=>d.append(el('span','pill',t)));return d};
const sec=(b,label,node)=>{const d=el('div','sec');d.append(el('span','lab',label),node);b.append(d)};
const meter=(p,cls)=>{const w=el('div','bar'),f=el('i',cls||'pos');f.style.width=p+'%';w.append(f);return w};
const bond=v=>{const w=el('div','bar bond'),f=el('i',v<0?'neg':'pos');f.style.left=(v<0?50+v/2:50)+'%';f.style.width=Math.abs(v)/2+'%';w.append(f,el('b'));return w};
const clock=()=>String(S.min/60|0).padStart(2,'0')+':'+String(S.min%60|0).padStart(2,'0');

function panel(title,build,btns){run=false;keys={};path=[];goal=null;mark=null;const b=$('box');b.innerHTML='';b.className='';b.append(el('h2','',title));build(b);
  for(const[t,f]of btns){const e=el('button','',t);e.onclick=f;b.append(e)}$('modal').hidden=false;b.scrollTop=0}

function journal(){const hid=S.hero||'me',lv=1+(S.xp/100|0),total=Object.keys(NPC).reduce((s,id)=>s+quizStats(id).done,0),all=Object.keys(NPC).reduce((s,id)=>s+quizStats(id).total,0);
  panel('Journal',b=>{
    const top=el('div','top');top.append(face(hid,'pf big'));const r=el('div');
    r.append(el('div','stg big',TEXT.heroNames[hid]),el('div','sub','Level '+lv+' · '+S.xp+' XP'),meter(S.xp%100,'xp'),el('div','sub',(100-S.xp%100)+' XP to next level'));
    top.append(r);b.append(top,el('p','desc',TEXT.heroDesc[hid]));
    sec(b,'Quest: '+TEXT.questName,el('div','','→ '+GOAL[S.step]));
    sec(b,'Day',el('div','','Day '+S.day+' · '+clock()));
    sec(b,'Quizzes mastered',el('div','',total+' of '+all));
    sec(b,'Objects read',el('div','',Object.keys(S.read||{}).length+' of '+THINGS.filter(t=>t.pages).length));
    sec(b,'Japanese',el('div','',jpRank().r[1]+' '+jpRank().r[2]+' · '+jpMastered()+' items mastered'));
    sec(b,'Inventory',el('div','',S.step>=STEPS.length?'Academy Crest':'empty'))},
    [['日本語 Japanese',japaneseHub,'go'],['Characters',roster],['Close',resume]])}

function roster(){panel('Characters',b=>{
    b.append(el('p','sub','Tap a character to open their profile.'));
    for(const id in NPC){const n=NPC[id],a=S.friend[id],c=el('div','card'),d=el('div','cb'),t=el('div','ct');
      t.append(el('strong','',n.name),el('span','role',n.role));
      d.append(t,el('div','stg',stage(a)+' · '+signed(a)),bond(a));
      c.append(face(id),d);c.onclick=()=>profile(id,roster);b.append(c)}},
    [['Journal',journal],['Close',resume]])}

function profile(id,back){back=back||roster;const n=NPC[id],a=S.friend[id],st=quizStats(id);
  const topicsAll=CONVO[id].filter(c=>!c.repair),seen=topicsAll.filter(c=>(S.convo[id]||{})[c.id]).length;
  panel(n.name+' · '+n.role,b=>{
    const top=el('div','top');top.append(face(id,'pf big'));const r=el('div');
    r.append(el('div','stg big','Bond Lv. '+bondLv(a)+' · '+stage(a)),bond(a),el('div','sub','Affection '+signed(a)+' (−100 to +100)'));
    top.append(r);b.append(top,el('p','desc',n.desc),el('p','quote',n.motto));
    sec(b,'Personality',tags(n.traits));sec(b,'Likes',tags(n.likes));sec(b,'Dislikes',tags(n.dislikes));
    sec(b,'Quiz mastery',meter(st.pct,'acc'));b.lastChild.append(el('span','sub',st.done+'/'+st.total+' questions mastered'));
    sec(b,'Conversations',el('div','',seen+' of '+topicsAll.length+' topics shared'));
    sec(b,'Right now',el('div','','At '+PLACE[place(id)]+' · '+clock()))},
    [['Back',back],['Close',resume]])}

$('cb').onclick=()=>run&&roster();
$('jpb').onclick=()=>run&&japaneseHub();
