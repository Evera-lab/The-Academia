// The academy hall artwork is kept separate from the gameplay map data.
IMG.map='assets/places/grand-fantasy-language-academy.webp';

function buildMap(image){
  const c=document.createElement('canvas');c.width=MW;c.height=MH;
  c.getContext('2d').drawImage(image,0,0,MW,MH);
  return c
}
