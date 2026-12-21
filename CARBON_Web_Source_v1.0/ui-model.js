/* DOM adapter for model.js. All numeric screens and exports use the same model. */
const M=CarbonModel,C=M.constants;
const fmt=x=>x.toLocaleString('en-US',{maximumFractionDigits:2});
const put=(id,v)=>document.getElementById(id).textContent=v;
const el=id=>document.getElementById(id);
const money=x=>(x<0?'−':'')+'€'+fmt(Math.abs(x));
const tryMoney=x=>(x<0?'−':'')+'TRY '+Math.round(Math.abs(x)).toLocaleString('en-US');
const mil=x=>(x/1e6).toLocaleString('en-US',{minimumFractionDigits:3,maximumFractionDigits:3});
const pct=x=>fmt(x*100)+'%';
const read=id=>+el(id).value;
function inputs(){return {demand:read('demand'),minB:read('minB'),prob:read('prob')/100,days:read('days'),shareA:read('shareA')/100,shareB:read('shareB')/100,thermal:read('thermal')/100,gasBasis:read('gasBasis'),capex:read('capex'),opex:read('opex'),extraElectricity:read('extraElectricity'),orderFee:read('orderFee'),holding:read('holding'),batch:read('batch'),layoutRate:read('layoutRate')}}
function calc(){
 const x=inputs(),m=M.calculate(x),p=m.plan,ok=m.feasible;
 put('dv',p.d+' t');put('bv',p.b+' t');put('pv',pct(x.prob));
 for(const [id,v] of Object.entries({output:ok?fmt(p.q):'—',cost:ok?money(m.lp.variableCost):'—',energy:ok?fmt(m.lp.total):'—',carbon:ok?fmt(m.lp.dailyCO2):'—',av:ok?p.a+' t':'—',bbv:ok?p.b+' t':'—',util:ok?'Capacity utilization: '+pct(p.q/C.capacity):'No feasible production allocation'}))put(id,v);
 el('abar').style.width=ok?p.a+'%':'0';el('bbar').style.width=ok?p.b+'%':'0';
 put('status',ok?'Feasible · demand fulfilled · energy-minimizing mix':!p.commitmentValid?'Infeasible · product minimums exceed total demand.':'Infeasible · demand exceeds 100 t/day capacity.');
 put('why',ok?`Produce ${p.a} t Standard and ${p.b} t Intensive. Standard uses 200 kWh less per tonne and costs €40 less per tonne. Flexible demand makes this allocation possible.`:!p.commitmentValid?`Required product minimums sum to ${C.minA+p.b} t/day, above demand of ${p.d}. Reduce the minimum or increase demand; the model does not produce unrequested surplus.`:`Demand exceeds capacity by ${p.capacityGap} t/day. Explore the Risk Lab; no operating results are invented for an infeasible plan.`);
 put('comparison',ok?`Demand fulfillment: 100% · Unused capacity: ${C.capacity-p.q} t/day · Dryer: ${fmt(p.q/C.dryerRate)} active hours, ${fmt(C.netHours-p.q/C.dryerRate)} hours spare · Energy intensity: ${fmt(m.lp.intensity)} kWh/t`:'No cost, energy or carbon result is reported for an infeasible plan.');
 linked(m);layoutUpdate(m);riskUpdate(m);renderDemo();
}
function linked(m){
 const x=m.input,p=m.plan;
 for(const [id,v] of Object.entries({daysV:x.days+' days',shareAV:pct(x.shareA),shareBV:pct(x.shareB),thermalV:pct(x.thermal),gasTariffV:'TRY '+(C.publishedGasTariff/x.gasBasis).toFixed(8)+'/kWh LHV',capexV:tryMoney(x.capex),opexV:tryMoney(x.opex)+'/yr',extraElectricityV:fmt(x.extraElectricity)+' kWh/day'}))put(id,v);
 if(!m.feasible){
  el('annual').value=0;inventoryCalc();
  ['chainOutput','chainIngredient','chainEnergy','chainEV','ev','strongNet','weakNet','strongEnergy','weakEnergy','breakEven','linkedOutcomes','lossProb','payback','expectedSaving','expectedCosts'].forEach(id=>put(id,'—'));
  put('decision','Resolve the production constraints first.');put('investmentWhy','No feasible production plan.');put('impactResult','No operating estimate available.');el('liveCompare').innerHTML='';el('treeRows').innerHTML='';put('liveWhy','Adjust demand or product commitments to obtain a feasible plan.');return;
 }
 const {baseline:b,lp:a,whr:w}=m,values=[b,a,w];
 el('annual').value=a.annualIngredient;inventoryCalc();put('chainOutput',fmt(p.q)+' t');put('chainIngredient',fmt(a.annualIngredient)+' t');put('chainEnergy',fmt(a.total)+' kWh');
 const rows=[
  ['Standard / Intensive (t/day)',s=>s.a+' / '+s.b],
  ['Daily output (t)',s=>fmt(s.output)],['Variable cost (EUR/day)',s=>money(s.variableCost)],['Electricity (kWh/day)',s=>fmt(s.electricity)],['Gas, LHV (kWh/day)',s=>fmt(s.gas)],['Total energy (kWh/day)',s=>fmt(s.total)],['Energy intensity (kWh/t)',s=>fmt(s.intensity)],['Energy productivity (kg/kWh)',s=>fmt(s.productivity)],['CO₂e (kg/day)',s=>fmt(s.dailyCO2)],['CO₂e (t/year)',s=>fmt(s.annualCO2)],['CO₂e reduction vs reference',s=>pct(1-s.annualCO2/b.annualCO2)],['Energy (MWh/year)',s=>fmt(s.annualMWh)],['Energy + WHR OPEX (m TRY/year)',s=>mil(s.annualOperatingCost)],['Annual ingredient (t)',s=>fmt(s.annualIngredient)]
 ];
 el('liveCompare').innerHTML=rows.map(([label,fn])=>'<tr><td>'+label+'</td>'+values.map(s=>'<td>'+fn(s)+'</td>').join('')+'</tr>').join('');
 put('liveWhy',`LP saves ${money(b.variableCost-a.variableCost)} and ${fmt(b.total-a.total)} kWh/day at unchanged output. Expected WHR (B) avoids ${fmt(b.annualCO2-w.annualCO2)} t CO₂e/year versus the comparison plan. EUR variable cost and TRY energy costs are NOT added together.`);
 const strong=m.branches.find(v=>v.label==='Base'&&v.performance==='Strong'),weak=m.branches.find(v=>v.label==='Base'&&v.performance==='Weak');
 put('strongNet',tryMoney(strong.net));put('weakNet',tryMoney(weak.net));
 put('strongEnergy',pct(C.strong)+' gas saving · '+pct(x.prob)+' performance probability');put('weakEnergy',pct(C.weak)+' gas saving · '+pct(1-x.prob)+' performance probability');
 put('chainEV',tryMoney(m.emv));put('ev',tryMoney(m.emv));put('lossProb',pct(m.lossProbability));put('payback',m.payback===null?'No positive annual savings':fmt(m.payback)+' years');put('expectedSaving',pct(m.expectedSaving));
 el('treeRows').innerHTML=m.branches.map(v=>`<tr><td>${v.performance} / ${v.label} (${v.mult.toFixed(2)}×)</td><td>${pct(v.probability)}</td><td>${pct(v.rate)}</td><td>${mil(v.annual)}</td><td class="${v.net<0?'negative':'positive'}">${mil(v.net)}</td></tr>`).join('');
 put('expectedCosts',`Five-year probability-weighted costs (m TRY): reference ${mil(m.expectedCosts.baseline)} · LP ${mil(m.expectedCosts.lp)} · LP + WHR ${mil(m.expectedCosts.whr)}.`);
 put('decision',m.emv>0?'Positive modeled EMV; validate before any WHR commitment.':m.emv<0?'Negative modeled EMV; LP alone has lower expected cost.':'Equal modeled expected cost.');
 put('linkedOutcomes',`Five-year loss probability: ${pct(m.lossProbability)} · Expected gas saving: ${pct(m.expectedSaving)}`);
 put('investmentWhy',`Incremental expected five-year WHR net benefit over LP: ${tryMoney(m.emv)}. Loss probability: ${pct(m.lossProbability)}. First validate demand and implement the LP pilot; WHR figures are illustrative and require a heat balance and supplier evidence.`);
 put('breakEven',`Base tariff · five-year break-even gas saving: ${pct(m.breakEven)}; simple payback at expected performance: ${m.payback===null?'not applicable':fmt(m.payback)+' years'}.`);
 const mode=el('adopt').value,s=mode==='strong'?m.strong:mode==='weak'?m.weak:mode==='expected'?w:a;
 put('impactResult',`Selected strategy: ${fmt(s.total)} kWh/day (${fmt(s.electricity)} electricity + ${fmt(s.gas)} gas LHV) · ${fmt(s.dailyCO2)} kg CO₂e/day · ${fmt(s.annualCO2)} t CO₂e/year · ${mil(s.annualOperatingCost)}m TRY/year operating energy + WHR OPEX.`);
}
function layoutUpdate(m){
 const x=m.input,q=m.plan.q,r=x.layoutRate,ok=m.feasible;
 put('layoutRateValue','€'+r.toFixed(3)+' / t·m');put('layoutOutput',ok?fmt(q)+' t/day':'Infeasible');el('layoutResults').hidden=!ok;el('layoutWarning').hidden=ok;document.querySelectorAll('.layoutFlow').forEach(e=>e.textContent=ok?fmt(q):'—');
 if(!ok)return;
 put('layoutA',fmt(m.layout.base)+' t·m');put('layoutB',fmt(m.layout.proposed)+' t·m');put('layoutCostA',money(m.layout.base*r)+'/day');put('layoutCostB',money(m.layout.proposed*r)+'/day');put('layoutSaving','33.3% lower movement · '+money(q*40*r)+'/day indicative saving');put('layoutAnnual','('+money(m.layout.annualSaving)+'/year at '+x.days+' operating days, before relocation costs).');
}
function riskUpdate(m){
 const loss=read('riskLoss'),stock=read('riskStock'),mult=read('riskPrice')/100,s=M.stress(m.input,loss,stock);
 put('riskLossV',loss+' t');put('riskStockV',stock+' t');put('riskPriceV',fmt(mult)+'×');
 if(!s){for(const id of ['riskDemand','riskCap','riskNeed','riskGap','riskBaseEV','riskEV'])put(id,'—');el('riskBar').style.width='0';el('riskRows').innerHTML='';put('riskExplanation','Product minimums exceed demand; correct the planning inputs.');put('riskChoice','No valid target mix.');put('riskInvest','No feasible base plan.');return;}
 put('riskDemand',fmt(s.q)+' t');put('riskCap',fmt(s.cap)+' t');put('riskNeed',fmt(s.need)+' t');put('riskGap',fmt(s.q-s.base)+' t');el('riskBar').style.width=100*s.base/s.q+'%';
 put('riskExplanation',s.base>=s.q-1e-8?'All planned output can be delivered.':'Binding limit: '+(s.cap<=s.mat?'available production capacity':'available ingredient')+'. Partial deliveries require customer agreement.');
 el('riskRows').innerHTML=s.rows.map(([label,q,c])=>`<tr><td>${label}</td><td>${fmt(q)}</td><td>${fmt(s.q-q)}</td><td>${fmt(c)}</td><td>${q>=s.q-1e-8?'Yes':'No'}</td></tr>`).join('');
 const full=s.rows.filter(r=>r[1]>=s.q-1e-8).sort((a,b)=>a[2]-b[2]);put('riskChoice',full.length?'Lowest modeled response premium among full-plan options: '+full[0][0]+'. Check safety, labor and supply constraints.':'No individual modeled response meets the full plan. Explore combined responses or renegotiate delivery commitments.');
 if(!m.feasible){put('riskBaseEV','—');put('riskEV','—');put('riskInvest','Annual investment analysis requires a feasible base production plan.');return;}
 const base=m.expectedAtPrice(1).net,ev=m.expectedAtPrice(mult).net;
 put('riskBaseEV',tryMoney(base));put('riskEV',tryMoney(ev));put('riskInvest',`At ${fmt(mult)}× both tariffs, the five-year net benefit at expected performance is ${tryMoney(ev)}. This is a deterministic price sensitivity, not the six-branch EMV.`);
}
let demoStep=0,demoOptimized=false;
const configs=[{k:'01 / Linear programming',t:'Can we deliver the same volume for less?',q:'Today the factory needs 90 tonnes. At least 20 tonnes must be Intensive and 30 tonnes Standard. The remaining 40 tonnes are flexible.',label:'Total daily demand',id:'demand',min:50,max:100,step:5,action:'Optimize the mix'},{k:'02 / Capacity management',t:'A new order is on the way.',q:'What if demand increases beyond the 100-tonne daily limit? An infeasible plan cannot generate valid energy or cost KPIs.',label:'New daily demand',id:'demand',min:50,max:120,step:5,action:'Try 110 tonnes'},{k:'03 / Decision tree',t:'What does heat recovery change?',q:'Compare six combinations of strong/weak gas savings and low/base/high energy tariffs. Change performance probability and see the modeled 5-year result.',label:'Probability of strong gas savings',id:'prob',min:0,max:100,step:5,action:'Try higher risk (10%)'}];
function setModel(id,v){el(id).value=v;calc();}
function fullReset(){for(const [id,v] of Object.entries({demand:90,minB:20,prob:60,days:300,shareA:40,shareB:50,thermal:60,gasBasis:.9,capex:2500000,opex:120000,extraElectricity:150,adopt:'expected',orderFee:200,holding:20,batch:1000,layoutRate:.02,riskLoss:20,riskStock:60,riskPrice:100})){el(id).value=v}calc();}
function showDemo(n,reset=true){demoStep=n;demoOptimized=false;if(reset)fullReset();const c=configs[n],sl=el('demoSlider');sl.min=c.min;sl.max=c.max;sl.step=c.step;sl.value=el(c.id).value;put('demoKicker',c.k);put('demoTitle',c.t);put('demoQuestion',c.q);put('demoLabel',c.label);put('demoAction',c.action);put('demoNext',n===2?'Finish / explore full model →':'Next decision →');document.querySelectorAll('[data-demo]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.demo===n)));renderDemo();}
function renderDemo(){
 const c=configs[demoStep],m=M.calculate(inputs()),p=m.plan;el('demoSlider').value=el(c.id).value;put('demoValue',el(c.id).value+(demoStep===2?'%':' t/day'));
 let rows=[],insight='';
 if(!m.feasible){rows=[['Demand',p.d+' t'],['Capacity',C.capacity+' t'],['Capacity shortfall',p.capacityGap+' t'],['Plan','Infeasible']];insight=!p.commitmentValid?'Product minimums exceed total demand.':'Demand exceeds nominal capacity; compare responses in the Risk Lab.';}
 else if(demoStep===0){const s=demoOptimized?m.lp:m.baseline;rows=[['Standard',s.a+' t'],['Intensive',s.b+' t'],['Daily variable cost',money(s.variableCost)],['Daily energy',fmt(s.total)+' kWh'],['Energy emissions',fmt(s.dailyCO2)+' kg CO₂e/day']];insight=demoOptimized?`Same output: ${money(m.baseline.variableCost-m.lp.variableCost)}, ${fmt(m.baseline.total-m.lp.total)} kWh and ${fmt(m.baseline.dailyCO2-m.lp.dailyCO2)} kg CO₂e saved per day.`:'Reference allocation: switch to the optimized mix to compare the same total output.';}
 else if(demoStep===1){rows=[['Output',p.q+' t'],['Unused capacity',(C.capacity-p.q)+' t'],['Active drying',fmt(p.q/C.dryerRate)+' h/day'],['Daily energy',fmt(m.lp.total)+' kWh']];insight='Feasible under modeled production commitments.';}
 else{rows=[['Expected 5-year benefit',tryMoney(m.emv)],['5-year loss probability',pct(m.lossProbability)],['Expected gas saving',pct(m.expectedSaving)],['Annual CO₂e (LP + WHR)',fmt(m.whr.annualCO2)+' t'],['Base-price payback',m.payback===null?'—':fmt(m.payback)+' years']];insight='Positive EMV is not a guarantee. WHR performance, prices and costs are scenario assumptions; validate before commitment.';}
 el('demoMetrics').innerHTML=rows.map(r=>'<div><small>'+r[0]+'</small><strong>'+r[1]+'</strong></div>').join('');put('demoInsight',insight);el('demoInsight').classList.toggle('demo-alert',!m.feasible);
}
function scenarioRows(){
 const x=inputs(),m=M.calculate(x),p=m.plan;
 const rows=[['Metric','Value','Unit'],['Dataset','CARBON IE101 Final model — 20 December 2026; hypothetical teaching case',''],['Demand',p.d,'t/day'],['Minimum Standard',C.minA,'t/day'],['Minimum Intensive',p.b,'t/day'],['Capacity',C.capacity,'t/day'],['Feasible',m.feasible?'Yes':'No',''],['Capacity shortfall',p.capacityGap,'t/day'],['Minimum commitment exceeds demand by',p.commitmentGap,'t/day'],['Operating days',x.days,'days/year'],['Gas share',x.thermal*100,'%'],['Electricity share',(1-x.thermal)*100,'%'],['Electricity EF',C.electricityFactor,'kg CO2e/kWh'],['Gas EF',C.gasFactor,'kg CO2e/kWh LHV'],['Electricity tariff',C.electricityTariff,'TRY/kWh'],['Gas tariff published',C.publishedGasTariff,'TRY/kWh'],['LHV/HHV billing factor',x.gasBasis,'ratio'],['Gas tariff modeled',C.publishedGasTariff/x.gasBasis,'TRY/kWh LHV'],['CAPEX',x.capex,'TRY'],['WHR OPEX',x.opex,'TRY/year'],['Added electricity',x.extraElectricity,'kWh/day'],['Strong performance probability',x.prob*100,'%'],['Strong gas savings',C.strong*100,'%'],['Weak gas savings',C.weak*100,'%'],['Horizon',C.horizon,'years undiscounted'],['Ingredient share Standard',x.shareA*100,'%'],['Ingredient share Intensive',x.shareB*100,'%'],['Order fee',x.orderFee,'EUR/order'],['Holding cost',x.holding,'EUR/t/year'],['Proposed order quantity',x.batch,'t']];
 if(m.feasible){
  for(const [name,s] of [['Reference',m.baseline],['LP',m.lp],['LP + expected WHR',m.whr]]){
   for(const [label,v,u] of [['Standard',s.a,'t/day'],['Intensive',s.b,'t/day'],['Variable cost',s.variableCost,'EUR/day'],['Electricity',s.electricity,'kWh/day'],['Natural gas LHV',s.gas,'kWh/day'],['Energy',s.total,'kWh/day'],['Energy intensity',s.intensity,'kWh/t'],['Energy productivity',s.productivity,'kg/kWh'],['Emissions',s.dailyCO2,'kg CO2e/day'],['Annual emissions',s.annualCO2,'t CO2e/year'],['Annual energy + maintenance',s.annualOperatingCost,'TRY/year'],['Annual ingredient',s.annualIngredient,'t/year']])rows.push([name+' — '+label,v,u]);
  }
  for(const b of m.branches)rows.push([b.performance+'/'+b.label+' joint probability',b.probability*100,'%'],[b.performance+'/'+b.label+' annual net',b.annual,'TRY/year'],[b.performance+'/'+b.label+' five-year net',b.net,'TRY']);
  rows.push(['WHR incremental EMV',m.emv,'TRY/5 years'],['WHR loss probability',m.lossProbability*100,'%'],['Base tariff expected annual net',m.baseAnnual,'TRY/year'],['Payback at mean performance',m.payback??'N/A','years'],['Break-even gas saving',m.breakEven*100,'%'],['Expected gas saving',m.expectedSaving*100,'%'],['EOQ',m.eoq,'t'],['Cycle cost at EOQ',m.cycle(m.eoq),'EUR/year'],['Same-demand EOQ saving',m.annualInventorySaving,'EUR/year'],['Layout annual gross savings',m.layout.annualSaving,'EUR/year'],['Expected five-year costs: baseline',m.expectedCosts.baseline,'TRY'],['Expected five-year costs: LP',m.expectedCosts.lp,'TRY'],['Expected five-year costs: LP+WHR',m.expectedCosts.whr,'TRY']);
 }
 const s=M.stress(x,read('riskLoss'),read('riskStock'));
 rows.push(['Risk capacity loss',read('riskLoss'),'t/day'],['Risk stock',read('riskStock'),'t'],['Risk price multiplier',read('riskPrice')/100,'ratio']);
 if(s)for(const [label,q,c] of s.rows)rows.push([label+' delivered',q,'t/day'],[label+' gap',s.q-q,'t/day'],[label+' premium',c,'EUR/day']);
 if(m.feasible)rows.push(['Risk sensitivity 5-year net at chosen price',m.expectedAtPrice(read('riskPrice')/100).net,'TRY']);
 return rows;
}
function setupModel(){
 ['demand','minB','prob','days','shareA','shareB','thermal','gasBasis','capex','opex','extraElectricity','adopt','layoutRate','riskLoss','riskStock','riskPrice','orderFee','holding','batch'].forEach(id=>el(id).addEventListener('input',calc));
 el('reset').onclick=()=>{demoOptimized=false;fullReset();};
 document.querySelectorAll('[data-case]').forEach(btn=>btn.onclick=()=>{fullReset();const v={normal:[90,20,60],surge:[110,20,60],risk:[90,20,10]}[btn.dataset.case];['demand','minB','prob'].forEach((id,i)=>el(id).value=v[i]);calc();});
 document.querySelectorAll('[data-stress]').forEach(btn=>btn.onclick=()=>{const v={normal:[0,60,100],outage:[20,60,100],supply:[0,20,100],price:[0,60,135],surge:[0,60,100]}[btn.dataset.stress];['riskLoss','riskStock','riskPrice'].forEach((id,i)=>el(id).value=v[i]);if(btn.dataset.stress==='surge')el('demand').value=110;else if(+el('demand').value>100)el('demand').value=90;calc();});
 el('demoArt').innerHTML=factory(false,'demoFactory').replaceAll('data-zone=','data-demo-zone=').replaceAll('role="button"','role="img"').replaceAll('tabindex="0"','tabindex="-1"');
 document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>showDemo(+b.dataset.demo));
 el('demoSlider').oninput=()=>setModel(configs[demoStep].id,el('demoSlider').value);
 el('demoAction').onclick=()=>{if(demoStep===0){demoOptimized=!demoOptimized;put('demoAction',demoOptimized?'Show reference mix':'Optimize the mix');}else if(demoStep===1){setModel('demand',read('demand')===110?90:110);put('demoAction',read('demand')===110?'Restore 90 tonnes':'Try 110 tonnes');}else{setModel('prob',read('prob')===10?60:10);put('demoAction',read('prob')===10?'Restore 60% probability':'Try higher risk (10%)');}renderDemo();};
 el('demoNext').onclick=()=>{if(demoStep<2)showDemo(demoStep+1);else location.hash='integrated';};el('demoReset').onclick=()=>showDemo(0);
 el('exportScenario').onclick=()=>{const csv=scenarioRows().map(r=>r.map(v=>'"'+String(typeof v==='number'?Number(v.toFixed(10)):v).replaceAll('"','""')+'"').join(',')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='CARBON_final_scenario.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);put('exportStatus','Scenario exported using the final model and current inputs.');};
 showDemo(0);
}
