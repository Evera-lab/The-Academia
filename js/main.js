// Startup: load all images, build tinted sprites, then start the game loop.
Promise.all(Object.entries(IMG).map(([k,src])=>new Promise(ok=>{const i=new Image();i.onload=()=>ok([k,i]);i.onerror=()=>console.error('Missing image: '+src);i.src=src}))).then(a=>{const raw=Object.fromEntries(a);pics.map=buildMap(raw.map);
 for(const id of['me','aressaga',...Object.keys(NPC)]){pics[id]={};for(const k of['down0','down1','down2','up0','side0','side1','side2','side3','portrait'])pics[id][k]=tinted(raw[id=='me'?k:id+'_'+k])}
 reset();menu();requestAnimationFrame(frame)});
