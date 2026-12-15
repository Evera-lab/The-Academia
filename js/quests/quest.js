// Story: quest steps (who to talk to, in order), goal text, and hero commentary.
const STEPS=['evelyn','arthur','felix','evelyn'],GOAL=['Greet Evelyn','Solve Arthur’s book puzzle','Answer Felix’s plant question','Return to Evelyn','Quest complete!'];
const QUEST_TASKS=[
  {id:'arthur',text:'ask Arthur to count our books'},
  {id:'felix',text:'ask Felix about our plants'},
  {id:'evelyn',text:'return to Evelyn'}
];
function skipSelfQuestSteps(){const hero=S.hero||'me';while(S.step<STEPS.length&&STEPS[S.step]==hero)S.step++}
function questIntro(){const tasks=QUEST_TASKS.filter(t=>t.id!=(S.hero||'me')).map(t=>t.text);return 'Help me write the welcome note! To do that, '+tasks.join(', then ')+'.'}
const NOTES={'Great window':'Tall round arches carry the weight down to both sides, so the wall can hold a very large window.','Word bookshelf':'Full bookshelves are heavy. A library floor must be designed for far more load than a bedroom floor.','Blackboard':'These circles could be a floor plan. Every good drawing starts with a center line.'};
// Affection stages: [minimum affection, name]. Affection ranges from -100 to 100.
const STAGES=[[-100,'Hostile'],[-50,'Cold'],[-10,'Wary'],[0,'Stranger'],[20,'Acquaintance'],[40,'Friend'],[60,'Close Friend'],[80,'Best Friend'],[100,'Deep Bond']];
