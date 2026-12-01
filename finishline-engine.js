/* v1.5: pack decisions, finish evidence, evolving practice and local feedback.
 * Presentation never changes race positions. All AI actions pay normal costs. */
(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.CV;
const S=typeof module!=='undefined'?require('./season-engine.js'):root.CVSeason;
const R=typeof module!=='undefined'?require('./racecraft-engine.js'):root.CVRacecraft;
const A=typeof module!=='undefined'?require('./adventure-engine.js'):root.CVAdventure;
const V=typeof module!=='undefined'?require('./varsity-engine.js'):root.CVVarsity;
const L=typeof module!=='undefined'?require('./camp-engine.js'):root.CVCampLife;
const games=['speed','endurance','strength','ladder','checkpoints','trail'];
const patternNames=['Familiar','Mixed rhythm','Race ready'];
const descriptions={
 speed:['','Alternate long and short strides. Read the target before each beat.','Triplet bursts and recovery beats change the rhythm every set.'],
 endurance:['','Follow long rolling changes in effort.','Follow a double wave: settle quickly, then hold your rhythm.'],
 strength:['','Logs arrive in pairs, with a recovery gap.','Short and long gaps alternate. Read ahead before jumping.'],
 ladder:['','Each set alternates quick and patient beats.','Three quick beats, then a rest. Stay precise after the break.'],
 checkpoints:['','Six new targets alternate between settling and climbing.','Targets change direction every stage. Bank the final second.'],
 trail:['','Read paired logs with longer gaps to recover.','Uneven log spacing tests timing, not repeated tapping.']
};
const number=(v,hi)=>Number.isFinite(v)?Math.round(E.clamp(v,0,hi)):0;
function fresh(){return{selected:{},targets:{},best:{},claimed:[],feedback:[],sequence:0};}
function ensure(s){return s.finishline??=fresh();}
function unlocked(s,id,level){return level===0||level===1&&(L.ensure(s).best[id]||0)>=60||level===2&&(ensure(s).best[id+'-1']||0)>=80;}
function clean(raw,s){const d=fresh();if(!raw||typeof raw!=='object')return d;
 for(const id of games){for(const level of [1,2])d.best[id+'-'+level]=number(raw.best?.[id+'-'+level],100);d.targets[id]=raw.targets?.[id]===true;}
 d.claimed=games.flatMap(id=>[1,2].filter(level=>Array.isArray(raw.claimed)&&raw.claimed.includes(id+'-'+level)&&d.best[id+'-'+level]>=75).map(level=>id+'-'+level));
 // Unlocks are validated against saved results; flags alone never unlock a set.
 for(const id of games){const n=number(raw.selected?.[id],2);d.selected[id]=n===1&&(L.ensure(s).best[id]||0)>=60||n===2&&d.best[id+'-1']>=80?n:0;}
 d.sequence=number(raw.sequence,999999);d.feedback=(Array.isArray(raw.feedback)?raw.feedback:[]).slice(-10).map(cleanFeedback).filter(Boolean);return d;
}
const priorSanitize=E.sanitize;E.sanitize=function(raw){const s=priorSanitize(raw);s.finishline=clean(raw?.finishline,s);return s;};
function select(s,id,level){if(!games.includes(id)||!Number.isInteger(level)||!unlocked(s,id,level))return false;ensure(s).selected[id]=level;return true;}
function configureTraining(s,a){const id=a.drill||games[a.index],d=ensure(s);a.techniqueLevel=d.selected[id]||0;a.skillTarget=d.targets[id]===true&&a.techniqueLevel>0;a.techniqueId=id;
 if(a.drill==='ladder'&&a.techniqueLevel){let t=.7;const intervals=a.techniqueLevel===1?[.62,1.1,.68,1.15,.72,1.2]:[.56,.56,1.45,.62,.62,1.55];for(let i=0;i<a.drillTargets.length;i++){a.drillTargets[i].at=t;t+=intervals[i%intervals.length]*(a.drillLevel==='expert'?.78:1);}}
}
function trainingBest(s,a){const id=a.drill||games[a.index],hard=a.drillLevel==='expert'||!a.drill&&a.trainingMode==='challenge',key=id+'-'+(hard?'hard':'standard')+(a.techniqueLevel?'-p'+a.techniqueLevel:'');return s.trailTraining?.best?.[key]||0;}
function trainingResult(s,a){if(a.techniqueRecorded)return a.techniqueRecorded;const level=a.techniqueLevel||0;if(!level)return null;const d=ensure(s),id=a.techniqueId||a.drill||games[a.index],key=id+'-'+level,q=Math.round(L.quality(a)*100),old=d.best[key]||0;
 d.best[key]=Math.max(old,q);const combo=id==='endurance'?3:id==='checkpoints'?4:6,met=q>=75&&a.maxCombo>=combo,first=a.skillTarget&&met&&!d.claimed.includes(key);if(first){d.claimed.push(key);s.coins+=25;}
 return a.techniqueRecorded={id,level,q,old,combo,met,first,unlocked:level===1&&old<80&&q>=80};
}
const originalProfile=A.profile;A.profile=function(a){const p=originalProfile(a),n=a.techniqueLevel||0;if(!n)return p;const beat=a.beat||0,hard=a.trainingMode==='challenge',phase=Math.min(3,Math.floor(a.t/5));
 return {...p,duration:(n===1?[1.2,.82,1.3,.9]:[.82,.82,1.4,.96])[beat%4]*(hard?.84:1),zone:a.index===0?[.35,.62,.44,.67][(beat+n)%4]:.5+Math.sin(a.t*(n===1?.48:.65))*.23+(n===2?Math.sin(a.t*1.15)*.055:0),gap:(n===1?[1.1,2.1,1.1,1.9]:[.95,1.75,1.2,1.95])[phase]*(hard?.88:1),phase:patternNames[n].toUpperCase()+' · '+['READ AHEAD','FIND THE CHANGE','RESET YOUR RHYTHM','FINISH CLEAN'][phase]};
};
function checkpointTargets(a){return a.techniqueLevel===2?[.7,.28,.76,.3,.68,.26]:a.techniqueLevel===1?[.4,.72,.35,.65,.27,.6]:null;}
function logGap(a,count){if(!a.techniqueLevel)return null;return (a.techniqueLevel===2?[62,108,76,124]:[76,132,82,124])[count%4]*(a.drillLevel==='expert'?.85:1);}

V.pattern={checkpointTargets,logGap};
function enabled(a){return !a.practice&&!a.scenario;}
const originalInit=R.init;R.init=function(a,s){originalInit(a,s);a.raceRules=15;};
function sameBranch(a,r,o){const distance=E.meets[a.index].distance,f=a.forks.find(f=>r.distance/distance>=f.start&&r.distance/distance<f.end);return !f||R.route(a,r,r.distance/distance).name===R.route(a,o,o.distance/distance).name;}
// All lane requests use one snapshot. Reserve crossings in stable ID order so
// shuffling the field array cannot decide who passes, or permit crossed swaps.
function relane(a,snapshot){if(!enabled(a))return;const accepted=[];
 for(const old of [...snapshot].sort((x,y)=>x.id-y.id)){if(old.player||old.finish!==null||old.distance<=100||a.t<old.laneReady)continue;
  const ahead=snapshot.filter(o=>o.id!==old.id&&o.finish===null&&o.lane===old.lane&&o.distance>old.distance&&sameBranch(a,old,o)).sort((x,y)=>x.distance-y.distance)[0];
  if(!ahead||ahead.distance-old.distance>32||!(old.blocked||old.surgeUntil>a.t||old.stats.speed>ahead.stats.speed+2||old.energy>ahead.energy+12))continue;
  const choices=[old.lane-1,old.lane+1].filter(l=>l>=0&&l<=2&&old.energy>=1.2).map(l=>{
   const occupants=snapshot.filter(o=>o.id!==old.id&&o.finish===null&&o.lane===l&&sameBranch(a,old,o));
   const room=Math.min(100,...occupants.filter(o=>o.distance>=old.distance).map(o=>o.distance-old.distance));
   const clear=!occupants.some(o=>Math.abs(o.distance-old.distance)<9)&&!accepted.some(x=>Math.abs(x.distance-old.distance)<12&&(x.from===l||x.to===l||x.to===old.lane));
   return{lane:l,room,clear};
  }).filter(x=>x.clear&&x.room>Math.max(16,ahead.distance-old.distance+8)).sort((x,y)=>y.room-x.room||x.lane-y.lane);
  const r=a.runners.find(r=>r.id===old.id);r.laneReady=a.t+1.6+(old.id%3)*.15;
  if(choices.length){const to=choices[0].lane;accepted.push({from:old.lane,to,distance:old.distance});r.lane=to;r.energy-=1.2;}
 }
}
function formation(a,r,progress,snapshot){if(r.energy<25)return{pace:0,label:'Recovering'};if(progress>.8)return{pace:r.energy>32?2:1,label:'Race the finish'};
 const team=snapshot.filter(o=>o.team===0&&o.finish===null).sort((x,y)=>y.stats.speed-x.stats.speed||x.id-y.id),slot=team.findIndex(o=>o.id===r.id),distances=team.map(o=>o.distance).sort((x,y)=>x-y),anchor=distances[Math.floor(distances.length/2)],target=anchor+(Math.floor(team.length/2)-slot)*16;
 if(r.distance<target-12&&r.energy>42)return{pace:2,label:'Closing to formation'};if(r.distance>target+16&&progress<.65)return{pace:0,label:'Regrouping ahead'};
 return{pace:progress>.65&&r.energy>45?2:1,label:progress>.65?'Release the pack':'Holding spaced formation'};
}
// Elite/Legends budget energy over the remaining distance. No catch-up speed,
// stat inflation beyond 100, or knowledge of the player's future inputs.
const beforeDecision=R.day.decision;
function energyBudget(a,r,progress){const terrain=R.route(a,r,progress),remaining=(E.meets[a.index].distance-r.distance)/(S.velocity(r,2,terrain.kind)*10*terrain.factor),drain=2.7*(1.15-r.stats.endurance*.006)+(terrain.kind==='hill'?.35:0)+(terrain.energyCost||0)+(a.condition==='rain'?.1:a.condition==='wind'?.14:0),reserve=(a.careerTier===2?19:27)+(r.id%3)*2;return r.energy>reserve+remaining*drain;}
function prepareKick(a,r,progress){if(r.finishKickUsed||progress<.89+(r.id%3)*.012)return;if(r.energy<20||r.surgeUntil>a.t){r.intent=null;r.finishWarningAt=null;return;}if(!r.finishWarningAt){r.finishWarningAt=a.t+.9;if(r.team!==0){r.intent='FINAL KICK';r.intentAt=r.finishWarningAt;}}else if(a.t>=r.finishWarningAt){r.finishKickUsed=true;r.finishKickUntil=a.t+5;r.intent=null;r.trailMoves.push({at:a.t,move:'FINAL KICK'});}}
R.day.decision=function(a,r,progress){
 const pack=enabled(a)&&a.mode==='team'&&r.team===0&&!r.player&&a.plan==='pack';
 const late=enabled(a)&&a.careerTier>=1;
 if(!late){if(pack){const choice=formation(a,r,progress,a.decisionSnapshot||a.runners);r.assignment=choice.label;return choice.pace;}return beforeDecision(a,r,progress);}
 r.circuitSpeed=1;prepareKick(a,r,progress);
 if(r.energy<20)return 0;if(r.finishKickUntil>a.t){r.assignment='Kicking through the line';return 2;}
 if(r.team===0){const choice=pack?formation(a,r,progress,a.decisionSnapshot||a.runners):{pace:beforeDecision(a,r,progress),label:r.assignment};
  if((a.plan==='attack'||a.plan==='patient'&&progress>.5||pack&&progress>.65)&&energyBudget(a,r,progress)){r.assignment='Pressing with reserves';return 2;}r.assignment=choice.label;return choice.pace;
 }
 if(a.t<(r.effortReady||0))return r.budgetPace??1;
 r.budgetPace=energyBudget(a,r,progress)?2:1;r.effortReady=a.t+1.2;r.assignment=r.budgetPace===2?'Pressing with reserves':'Saving a finishing gear';return r.budgetPace;
};
function kicking(a,r){return enabled(a)&&!r.player&&r.finishKickUntil>a.t;}
R.pack={enabled,relane,kicking};

// A single projection, never cosmetic position shifts. Smaller distant runners
// and rank-only badges leave room for close passes without hiding the captain.
function camera(a,slope=0){const p=a.runners[0],distance=E.meets[a.index].distance,finish=E.clamp(1-(distance-p.distance)/260,0,1),zoom=3.6+finish*.85,anchor=220-finish*35,occupied=[[],[],[]],visible=[],hidden=[];occupied[p.lane].push(anchor);
 const ordered=S.raceOrder(a.runners),candidates=a.runners.filter(r=>!r.player).sort((x,y)=>(x.id===a.partnerId?-1:y.id===a.partnerId?1:0)||Math.abs(x.distance-p.distance)-Math.abs(y.distance-p.distance)||x.id-y.id);
 for(const r of candidates){const x=anchor+(r.distance-p.distance)*zoom,l=r.lane;if(x<30||x>770||occupied[l].some(v=>Math.abs(v-x)<54)){hidden.push(r);continue;}occupied[l].push(x);visible.push({r,x,label:Math.abs(x-anchor)>88||l!==p.lane,rank:ordered.indexOf(r)+1});}
 visible.push({r:p,x:anchor,label:true,rank:ordered.indexOf(p)+1});return{visible:visible.sort((x,y)=>(x.r.visualLane??x.r.lane)-(y.r.visualLane??y.r.lane)||(x.r.player?1:-1)),hidden,zoom,anchor,finish,finishX:anchor+(distance-p.distance)*zoom,slope};
}
function finishSummary(a){const p=a.runners[0];if(p.finish===null)return null;const order=S.raceOrder(a.runners).filter(r=>r.finish!==null),place=order.indexOf(p)+1,neighbors=order.filter(r=>r!==p).sort((x,y)=>Math.abs(x.finish-p.finish)-Math.abs(y.finish-p.finish)||x.id-y.id),rival=neighbors[0],gap=rival?Math.abs(rival.finish-p.finish):null;
 return{place,rival,gap,close:gap!==null&&gap<=.3,tied:gap!==null&&gap<1e-8,wonDuel:rival?place<order.indexOf(rival)+1:false,rows:order.slice(Math.max(0,place-3),Math.min(order.length,place+2)).map(r=>({id:r.id,name:r.name,player:!!r.player,place:order.indexOf(r)+1,time:r.finish,gap:r.finish-p.finish}))};
}
const categories=['Race visibility','Controls','Difficulty','Training','Bug','Something else'];
function cleanFeedback(raw){if(!raw||typeof raw!=='object'||!categories.includes(raw.category))return null;const rating=k=>Number.isInteger(raw[k])&&raw[k]>=1&&raw[k]<=5?raw[k]:null;if(!rating('fun')||!rating('clarity')||!rating('challenge'))return null;return{id:number(raw.id,999999),category:raw.category,fun:rating('fun'),clarity:rating('clarity'),challenge:rating('challenge'),note:String(raw.note||'').replace(/[\u0000-\u001f]/g,' ').slice(0,600),context:String(raw.context||'Camp').slice(0,100),version:'1.5'};}
function feedback(s,input,context){const d=ensure(s),entry=cleanFeedback({...input,id:Math.min(999999,d.sequence+1),context});if(!entry)return null;d.sequence=entry.id;d.feedback.push(entry);d.feedback=d.feedback.slice(-10);return entry;}
function exportFeedback(s){return JSON.stringify({format:'chasing-varsity-feedback',version:1,gameVersion:'1.5',reports:ensure(s).feedback},null,2);}
const api={games,patternNames,descriptions,ensure,clean,unlocked,select,configureTraining,trainingBest,trainingResult,checkpointTargets,logGap,enabled,sameBranch,relane,formation,energyBudget,prepareKick,kicking,camera,finishSummary,categories,cleanFeedback,feedback,exportFeedback};
if(typeof module!=='undefined')module.exports=api;else root.CVFinishline=api;
})(typeof window!=='undefined'?window:globalThis);
