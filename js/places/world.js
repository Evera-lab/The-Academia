// World / background: map size, walkable areas, collisions, NPC routes and map layers.
const PLACE={hall:'Grand Hall',terrace:'East Language Classroom',lounge:'West Reading Nook',garden:'East Study Tables'};
const MW=1672,MH=941,START=[830,735];
const HERO_SPOTS={me:[760,470],aressaga:[920,470]};
const WALK=[
  [0,300,610,140],[555,400,85,90],[0,460,620,305],
  [610,300,480,480],[1060,400,80,90],
  [1090,300,582,145],[1090,450,582,315],
  [610,770,480,171]
];
const HUB=[840,700],PATH={
  hall:{arthur:[840,575],evelyn:[755,630],felix:[940,660]},
  terrace:[[840,700],[1010,700],[1080,620],[1120,510],[1300,510],[1500,440]],
  lounge:[[840,700],[700,700],[625,650],[540,650],[450,650]],
  garden:[[840,700],[1010,700],[1090,700],[1280,700]]
};
const SOLID=[
  [72,318,350,112],[110,580,310,160],
  [1130,315,500,40],[1130,385,500,38],
  [1120,525,320,100],[1410,650,210,100],
  [785,275,120,40]
];
const PROPS=[];
