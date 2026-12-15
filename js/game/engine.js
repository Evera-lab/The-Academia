// Game engine: state, dialogue/menus, movement, drawing and input.
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
const fresh=()=>({day:1,min:480,step:0,xp:0,x:START[0],y:START[1],mastery:{},friend:{arthur:0,evelyn:0,felix:0},talked:{},quiz:{},convo:{},jp:{box:{},seen:{},romaji:true,right:0,total:0,sessions:0,xp:0}});
let S=fresh(),run=false,started=false,me={dir:[0,0],t:0},people={},keys={},pics={},last=0,path=[],goal=null,mark=null,cam={z:1,cx:0,cy:0};
const place=id=>NPC[id].sch.reduce((p,e)=>S.min/60>=e[0]?e[1]:p,NPC[id].sch.at(-1)[1]);
const spots=(p,id)=>p=='hall'?[PATH.hall[id]]:PATH[p];
function reset(){people={};const hero=S.hero||'me';for(const id of PLAYABLE_HEROES){if(id==hero)continue;
  const s=NPC[id]?spots(place(id),id).at(-1):HERO_SPOTS[id];
  people[id]={x:s[0],y:s[1],at:NPC[id]?place(id):null,route:[],dir:[0,0],t:0}}}
const inside=(r,x,y,m=0)=>x>=r[0]-m&&x<r[0]+r[2]+m&&y>=r[1]-m&&y<r[1]+r[3]+m;
const blocked=(x,y)=>SOLID.some(r=>inside(r,x,y,r[4]??SOLID_PADDING));
function walkable(x,y){return WALK.some(r=>inside(r,x,y))&&!blocked(x,y)&&!Object.values(people).some(p=>{const d=Math.hypot(p.x-x,p.y-y);return d<28&&d<Math.hypot(p.x-S.x,p.y-S.y)})}
const thing=()=>THINGS.filter(t=>Math.hypot(t.x-S.x,t.y-S.y)<75).sort((a,b)=>Math.hypot(a.x-S.x,a.y-S.y)-Math.hypot(b.x-S.x,b.y-S.y))[0];
function read(t,i=0){S.read=S.read||{};if(!S.read[t.n]){S.read[t.n]=1;S.xp+=5}
 const b=i+1<t.pages.length?[['Next page',()=>read(t,i+1)]]:[];show(t.n,t.pages[i]+(S.hero=='aressaga'&&!i&&NOTES[t.n]?'\n\nAressaga, as an architect: “'+NOTES[t.n]+'”':''),[...b,['Close',resume]])}
const near=()=>Object.keys(people).find(id=>Math.hypot(people[id].x-S.x,people[id].y-S.y)<70);
// Click-to-move: A* over a 10px grid of the static walkable area, then line-of-sight smoothing.
const CS=10,GW=Math.ceil(MW/CS),GH=Math.ceil(MH/CS),wk=(x,y)=>WALK.some(r=>inside(r,x,y))&&!blocked(x,y);
function route(tx,ty){const ok=(i,j)=>wk(i*CS+CS/2,j*CS+CS/2),cl=(v,m)=>Math.min(m-1,Math.max(0,v/CS|0)),key=(i,j)=>j*GW+i;
 const si=cl(S.x,GW),sj=cl(S.y,GH);let ti=cl(tx,GW),tj=cl(ty,GH);
 if(!ok(ti,tj)){let b=1e9;for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)if(ok(i,j)){const d=Math.hypot(i*CS+5-tx,j*CS+5-ty);if(d<b){b=d;ti=i;tj=j}}}
 const gs={[key(si,sj)]:0},from={},open=[[si,sj]],done=new Set;
 while(open.length){let bi=0,bf=1e9;open.forEach((n,k)=>{const f=gs[key(n[0],n[1])]+Math.hypot(n[0]-ti,n[1]-tj);if(f<bf){bf=f;bi=k}});const[i,j]=open.splice(bi,1)[0];if(i==ti&&j==tj)break;done.add(key(i,j));
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const ni=i+a,nj=j+b,nk=key(ni,nj);if(ni<0||nj<0||ni>=GW||nj>=GH||done.has(nk)||!ok(ni,nj)||(a&&b&&!(ok(i+a,j)&&ok(i,j+b))))continue;
   const c=gs[key(i,j)]+(a&&b?1.41:1);if(gs[nk]==null||c<gs[nk]){gs[nk]=c;from[nk]=[i,j];if(!open.some(n=>n[0]==ni&&n[1]==nj))open.push([ni,nj])}}}
 if(gs[key(ti,tj)]==null)return[];
 const p=[];let c=[ti,tj];while(c&&!(c[0]==si&&c[1]==sj)){p.unshift([c[0]*CS+CS/2,c[1]*CS+CS/2]);c=from[key(c[0],c[1])]}
 if(wk(tx,ty)&&p.length)p[p.length-1]=[tx,ty];
 const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5);for(let k=1;k<=n;k++)if(!wk(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true};
 const out=[];let cur=[S.x,S.y],k=0;while(k<p.length){let m=k;for(let q=p.length-1;q>k;q--)if(clear(cur,p[q])){m=q;break}out.push(p[m]);cur=p[m];k=m+1}return out}

function show(title,text,btns,face){run=false;keys={};path=[];goal=null;mark=null;const b=$('box');b.innerHTML='';b.className='';
 if(face){const i=new Image();i.src=face.toDataURL();b.append(i)}
 for(const[t,v]of[['h2',title],['p',text]]){const e=document.createElement(t);e.textContent=v;b.append(e)}
 for(const[t,f]of btns){const e=document.createElement('button');e.textContent=t;e.onclick=f;b.append(e)}
 $('modal').hidden=false}
function resume(){$('modal').hidden=true;run=started=true;$('hud').hidden=false}
function load(){try{const d=JSON.parse(localStorage.getItem('academia'));if(d&&d.friend){const f=fresh();return{...f,...d,friend:{...f.friend,...d.friend},quiz:d.quiz||{},convo:d.convo||{},jp:{...f.jp,...(d.jp||{})}}}}catch(e){}return null}
function save(){let ok=true;try{localStorage.setItem('academia',JSON.stringify(S))}catch(e){ok=false}show('Save',ok?TEXT.saved:TEXT.saveFailed,[['Continue',resume]])}
function begin(d){S=d||fresh();skipSelfQuestSteps();reset();if(!walkable(S.x,S.y)){S.x=START[0];S.y=START[1]}resume()}
function menu(){started=false;$('hud').hidden=true;const d=load();show(TEXT.title,TEXT.subtitle+'\n\n'+TEXT.controls,[['New Game',choose],...(d?[['Continue',()=>begin(d)]]:[])])}
function choose(){show('Choose a character to play','',[...PLAYABLE_HEROES.map(id=>[TEXT.heroNames[id],()=>begin({...fresh(),hero:id})]),['Back',menu]]);
 const box=$('box');box.className='hero-pick';
 [...box.querySelectorAll('button')].slice(0,PLAYABLE_HEROES.length).forEach((b,i)=>{
  const id=PLAYABLE_HEROES[i],label=TEXT.heroNames[id],im=new Image();
  im.src=pics[id].portrait.toDataURL();im.alt='';im.setAttribute('aria-hidden','true');
  b.textContent='';b.append(im,el('span','',label));
 })}
function pause(){show('Paused','',[['Resume',resume],['Save',save],['Main Menu',menu]])}
function tinted(img,color){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);if(color){x.globalCompositeOperation='multiply';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='destination-in';x.drawImage(img,0,0)}return c}
function actor(a,set,name){const[dx,dy]=a.dir,n=a.t|0;let f='down0';if(dx)f='side'+n%4;else if(dy<0)f='up0';else if(dy>0)f=['down0','down1','down0','down2'][n%4];
 g.fillStyle='rgba(35,20,45,.22)';g.beginPath();g.ellipse(a.x,a.y-1,23,8,0,0,7);g.fill();g.fillStyle='rgba(35,20,45,.25)';g.beginPath();g.ellipse(a.x,a.y-1,15,5,0,0,7);g.fill();g.save();g.translate(a.x,a.y-Math.abs(Math.sin(a.t*Math.PI/2))*3);if(dx<0)g.scale(-1,1);{const w=set[f].width*.21,t=set[f].height*.21;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(set[f],-w/2,-t,w,t);g.imageSmoothingEnabled=false};g.restore();
 if(name){g.textAlign='center';g.lineWidth=4;g.strokeStyle='#1b1a33';g.fillStyle='#fff';g.font='14px Georgia';const ly=a.y-set[f].height*.21-4;g.strokeText(name,a.x,ly);g.fillText(name,a.x,ly)}}
function update(dt){S.min+=dt*2;if(S.min>=1440){S.min-=1440;S.day++}
 if(path.length){const w=path[0],ex=w[0]-S.x,ey=w[1]-S.y,d=Math.hypot(ex,ey),s=170*dt;
  if(d<=s){S.x=w[0];S.y=w[1];path.shift()}else{S.x+=ex/d*s;S.y+=ey/d*s;me.dir=Math.abs(ex)>Math.abs(ey)?[Math.sign(ex),0]:[0,Math.sign(ey)]}me.t+=dt*8}else{me.dir=[0,0];me.t=0;mark=null}
 if(goal){const n=goal.npc;let ok=n?Math.hypot(people[n].x-S.x,people[n].y-S.y)<62:!path.length;
  if(!ok&&!path.length){path=route(people[n].x,people[n].y);ok=!path.length}
  if(ok){const o=goal.obj;goal=null;path=[];me.dir=[0,0];if(n)interact(n);else if(o)o.action?window[o.action]():read(o)}}
 for(const id in people){if(!NPC[id])continue;const p=people[id],to=place(id);
  if(to!=p.at&&!p.route.length){p.route=[...(p.at=='hall'?[]:[...PATH[p.at]].reverse()),HUB,...spots(to,id)];p.at=to}
  p.dir=[0,0];const w=p.route[0];
  if(w&&Math.hypot(p.x-S.x,p.y-S.y)>60){const ex=w[0]-p.x,ey=w[1]-p.y,d=Math.hypot(ex,ey),s=80*dt;
   if(d<=s){p.x=w[0];p.y=w[1];p.route.shift()}else{p.x+=ex/d*s;p.y+=ey/d*s;p.dir=Math.abs(ex)>Math.abs(ey)?[Math.sign(ex),0]:[0,Math.sign(ey)]}}
  p.t=p.dir[0]||p.dir[1]?p.t+dt*8:0}}
function draw(){const W=cv.clientWidth,H=cv.clientHeight,r=devicePixelRatio||1;if(cv.width!=W*r|0||cv.height!=H*r|0){cv.width=W*r;cv.height=H*r}
 const z=Math.max(W/MW,H/MH),vw=W/z,vh=H/z;
 const cx=(MW-vw)/2,cy=(MH-vh)/2;
 cam={z,cx,cy};g.setTransform(r*z,0,0,r*z,-cx*r*z,-cy*r*z);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(pics.map,0,0,MW,MH);g.imageSmoothingEnabled=false;
 if(mark){const p=1+Math.sin(last/160)*.18;g.strokeStyle='rgba(255,224,138,.95)';g.lineWidth=2.5;g.beginPath();g.ellipse(mark[0],mark[1],16*p,7*p,0,0,7);g.stroke();g.fillStyle='rgba(255,224,138,.35)';g.fill()}
 const list=PROPS.map(([y,p])=>[y,()=>{g.save();g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.clip();g.drawImage(pics.map,0,0,MW,MH);g.restore()}]);
 for(const id in people)list.push([people[id].y,()=>actor(people[id],pics[id],NPC[id]?.name||characterName(id))]);
 for(const t of THINGS)list.push([2000,()=>{g.fillStyle='#ffe08a';g.strokeStyle='#1b1a33';g.lineWidth=4;g.font='18px Georgia';g.textAlign='center';const y=t.y-45+Math.sin(last/300)*3;g.strokeText('✦',t.x,y);g.fillText('✦',t.x,y)}]);
 const hero=S.hero||'me';list.push([S.y,()=>actor({...me,x:S.x,y:S.y},pics[hero],characterName(hero))]);list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
 g.fillStyle='rgba(255,243,210,.55)';for(let i=0;i<28;i++){const t=last/5000+i*7.3;g.fillRect((i*97+Math.sin(t*2)*26+last/70)%MW,110+((i*53+last/28)%380),1.6,1.6)}
 const h=S.min/60,dark=Math.max(0,Math.min(1,Math.max(h-17,7-h)/3));
 g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${255-140*dark},${255-132*dark},${255-64*dark})`;g.fillRect(cx,cy,vw,vh);g.globalCompositeOperation='source-over'}
function characterName(id){return id=='me'?'New student':id=='aressaga'?'Aressaga':NPC[id].name}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(run)update(dt);draw();
 const n=run&&near(),o=run&&!n&&thing();$('act').hidden=!n&&!o;if(n||o){const s='[F] '+(n?'Talk to '+characterName(n):(o.action?'Study: ':'Read: ')+o.n);if($('act').textContent!=s)$('act').textContent=s}
 const t='Day '+S.day+'  '+String(S.min/60|0).padStart(2,'0')+':'+String(S.min%60|0).padStart(2,'0')+'\n'+GOAL[S.step];if($('info').textContent!=t)$('info').textContent=t;requestAnimationFrame(frame)}
const act=()=>{if(!run)return;const n=near(),o=thing();if(n)interact(n);else if(o)o.action?window[o.action]():read(o)};
onkeydown=e=>{const k=e.key.toLowerCase();if(k.startsWith('arrow'))e.preventDefault();keys[k]=true;if(e.repeat||!started)return;
 if(k=='f')act();if(k=='j')run?journal():resume();if(k=='c')run?roster():resume();if(k=='k')run?japaneseHub():resume();if(k=='escape')run?pause():resume()};
onkeyup=e=>keys[e.key.toLowerCase()]=false;onblur=()=>keys={};
cv.addEventListener('pointerdown',e=>{if(!run)return;const rc=cv.getBoundingClientRect(),wx=cam.cx+(e.clientX-rc.left)/cam.z,wy=cam.cy+(e.clientY-rc.top)/cam.z;
 const id=Object.keys(people).find(i=>{const p=people[i];return Math.abs(p.x-wx)<32&&wy>p.y-125&&wy<p.y+14}),
  o=id?null:THINGS.filter(t=>Math.hypot(t.x-wx,t.y-35-wy)<52).sort((a,b)=>Math.hypot(a.x-wx,a.y-35-wy)-Math.hypot(b.x-wx,b.y-35-wy))[0];
 if(id){goal={npc:id};path=route(people[id].x,people[id].y);mark=null}else if(o){goal={obj:o};path=route(o.x,o.y);mark=null}
 else{goal=null;path=route(wx,wy);mark=path.length?path[path.length-1].slice():null}});
$('act').onclick=act;$('jb').onclick=()=>run&&journal();$('mb').onclick=()=>run&&pause();
