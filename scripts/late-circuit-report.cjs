// A controlled strategy comparison. Same squad, weather and captain controller
// for every plan; this measures consequences, not human enjoyment or difficulty.
const {race}=require('./balance-report.cjs');
const E=require('../engine'),S=require('../season-engine');
function compare(){const report=[];
 for(const rating of [88,94,100])for(const index of [0,3,5]){
  const rows=[];
  for(const plan of ['patient','pack','attack']){
   const s=E.sanitize(E.fresh());s.coins=1000;S.recruit(s,'jules');S.recruit(s,'leo');
   s.stats={speed:rating,endurance:rating,strength:rating};
   s.season.roster.forEach(r=>r.stats={...s.stats});
   const result=race(s,index,2,plan),scores=S.scoreTeams(S.raceOrder(result.a.runners));
   rows.push({plan,rank:result.rank,score:scores.find(x=>x.team===0).score,captainSeconds:result.time,blockedSeconds:result.blocked});
  }
  report.push({rating,course:E.meets[index].name,rows});
 }
 return report;
}
if(require.main===module)console.log(JSON.stringify(compare(),null,2));
module.exports={compare};
