/* CARBON IE101 — canonical educational model, Final Report 20 Dec 2026.
   Monetary models are deliberately separate: EUR product/layout/EOQ premiums;
   TRY energy tariffs and WHR capital/maintenance. */
(function(root){
  "use strict";
  const constants=Object.freeze({capacity:100,minA:30,days:300,weekDays:6,netHours:20,dryerRate:5,
    electricityFactor:.462,gasFactor:.2021562,electricityTariff:3.516914,publishedGasTariff:1.75218007,
    lhvRatio:.90,capex:2500000,opex:120000,extraElectricity:150,horizon:5,
    strong:.15,weak:.03,prob:.6,priceCases:[{label:"Low",mult:.8,p:.25},{label:"Base",mult:1,p:.5},{label:"High",mult:1.35,p:.25}]
  });
  const C=constants;
  const defaults={demand:90,minB:20,days:300,shareA:.4,shareB:.5,thermal:.6,prob:.6,gasBasis:.9,capex:C.capex,opex:C.opex,extraElectricity:C.extraElectricity,orderFee:200,holding:20,batch:1000,layoutRate:.02};
  function plan(d,b) {
    const feasible=d<=C.capacity && d>=C.minA+b && d>0 && b>=0;
    return {d,b,a:d-b,q:d,required:Math.max(d,C.minA+b),feasible,commitmentValid:d>=C.minA+b,capacityGap:Math.max(0,d-C.capacity),commitmentGap:Math.max(0,C.minA+b-d)};
  }
  function energy(a,b,x,gasSaving=0,extra=0){
    const raw=400*a+600*b, electricity=raw*(1-x.thermal)+extra, gas=raw*x.thermal*(1-gasSaving), total=electricity+gas, output=a+b;
    const dailyCO2=electricity*C.electricityFactor+gas*C.gasFactor;
    const annualEnergyCost=x.days*(electricity*C.electricityTariff+gas*C.publishedGasTariff/x.gasBasis);
    return {a,b,output,electricity,gas,total,dailyCO2,annualCO2:dailyCO2*x.days/1000,annualMWh:total*x.days/1000,annualEnergyCost,
      variableCost:180*a+220*b,intensity:total/output,productivity:output*1000/total,co2Intensity:dailyCO2/output,
      annualIngredient:(a*x.shareA+b*x.shareB)*x.days};
  }
  function calculate(input={}){
    const x={...defaults,...input}, p=plan(x.demand,x.minB);
    if(!p.feasible)return {input:x,plan:p,feasible:false};
    const delta=Math.min(15,p.a-C.minA);
    const baseline=energy(p.a-delta,p.b+delta,x);
    const lp=energy(p.a,p.b,x);
    const expectedSaving=x.prob*C.strong+(1-x.prob)*C.weak;
    const strong=energy(p.a,p.b,x,C.strong,x.extraElectricity),weak=energy(p.a,p.b,x,C.weak,x.extraElectricity),whr=energy(p.a,p.b,x,expectedSaving,x.extraElectricity);
    for(const s of [strong,weak,whr])s.annualOperatingCost=s.annualEnergyCost+x.opex;
    baseline.annualOperatingCost=baseline.annualEnergyCost;lp.annualOperatingCost=lp.annualEnergyCost;
    const branch=(rate,mult)=>{const annual=x.days*(lp.gas*rate*C.publishedGasTariff/x.gasBasis-x.extraElectricity*C.electricityTariff)*mult-x.opex;return {annual,net:C.horizon*annual-x.capex}};
    const branches=C.priceCases.flatMap(price=>[{performance:"Strong",rate:C.strong,p:x.prob},{performance:"Weak",rate:C.weak,p:1-x.prob}].map(perf=>({...price,...perf,priceProbability:price.p,probability:price.p*perf.p,...branch(perf.rate,price.mult)})));
    const emv=branches.reduce((a,b)=>a+b.probability*b.net,0),lossProbability=branches.filter(b=>b.net<0).reduce((a,b)=>a+b.probability,0);
    const baseAnnual=branch(expectedSaving,1).annual, breakEven=(x.capex/C.horizon+x.opex+x.days*x.extraElectricity*C.electricityTariff)/(x.days*lp.gas*C.publishedGasTariff/x.gasBasis);
    const avgMult=C.priceCases.reduce((a,b)=>a+b.mult*b.p,0);
    const expectedCosts={baseline:baseline.annualEnergyCost*C.horizon*avgMult,lp:lp.annualEnergyCost*C.horizon*avgMult,whr:whr.annualEnergyCost*C.horizon*avgMult+x.opex*C.horizon+x.capex};
    const expectedAtPrice=mult=>branch(expectedSaving,mult);
    const D=lp.annualIngredient,K=x.orderFee,H=x.holding,Q=x.batch,eoq=Math.sqrt(2*D*K/H),cycle=q=>D*K/q+H*q/2;
    return {input:x,plan:p,feasible:true,baseline,lp,whr,strong,weak,delta,expectedSaving,branches,emv,lossProbability,baseAnnual,payback:baseAnnual>0?x.capex/baseAnnual:null,breakEven,expectedCosts,expectedAtPrice,eoq,cycle,annualInventorySaving:cycle(Q)-cycle(eoq),layout:{base:p.q*120,proposed:p.q*80,annualSaving:p.q*40*x.layoutRate*x.days}};
  }
  function stress(input,loss,stock){
    const x={...defaults,...input},p=plan(x.demand,x.minB);if(!p.commitmentValid)return null;
    const need=p.a*x.shareA+p.b*x.shareB,cap=C.capacity-loss,mat=need>0?stock*p.q/need:p.q,
      base=Math.min(p.q,cap,mat),ot=Math.min(p.q,cap+Math.min(15,loss),mat),external=Math.min(30,p.q-base);
    return {q:p.q,a:p.a,need,cap,mat,base,rows:[["Accept backlog",base,0],["Restore capacity with overtime",ot,(ot-base)*60],["Qualified external supply",base+external,external*100]]};
  }
  const api={constants,defaults,plan,calculate,stress};root.CarbonModel=api;if(typeof module!=="undefined")module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
