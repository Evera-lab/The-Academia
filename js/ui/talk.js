// Character conversations sit at the bottom so the scene stays visible.
const talkTo=interact,backToGame=resume;
interact=id=>{$('modal').classList.add('talk');talkTo(id)};
resume=()=>{$('modal').classList.remove('talk');backToGame()};
