// Synthetic distribution-grid fixture. No real telemetry, predictions or control.
(() => {
  const A=(id,name,type,x,y,parent,voltage,load,kw,extra={})=>({id,name,type,x,y,parent,voltage,load,kw,status:"normal",source:"Measured",phase:"R/Y/B",...extra});
  const assets=[
    A("S-01","11 kV incoming supply","Substation",65,300,null,1.01,66,420,{nominal:11000}),
    A("T-04","Transformer 04","Transformer",205,135,"S-01",.971,92,230,{status:"warning",nominal:400,temp:78,tap:2,pf:.92,phaseV:[228,219,231],phaseI:[120,155,113],neutral:35,imbalance:19.8}),
    A("T-05","Transformer 05","Transformer",205,465,"S-01",1.00,76,190,{nominal:400,temp:62,tap:0,pf:.97,phaseV:[230,231,232],phaseI:[93,94,95],neutral:2,imbalance:1.1}),
    A("B-04","400 V bus 04","Bus",340,135,"T-04",.971,92,230,{nominal:400,phaseV:[228,219,231],phaseI:[120,155,113],neutral:35,imbalance:19.8}),
    A("B-05","400 V bus 05","Bus",340,465,"T-05",1.00,76,190,{nominal:400,phaseV:[230,231,232],phaseI:[93,94,95],neutral:2,imbalance:1.1}),
    A("F-12","Feeder 12","Feeder",470,135,"B-04",.965,104,230,{status:"critical",phaseV:[227,218,230],phaseI:[120,155,113],neutral:35,imbalance:19.8,pf:.92}),
    A("F-16","Feeder 16","Feeder",470,465,"B-05",.995,76,190,{phaseV:[229,230,231],phaseI:[93,94,95],neutral:2,imbalance:1.1,pf:.97}),
    A("SW-12","Feeder 12 breaker","Switch",600,135,"F-12",.964,104,230,{status:"critical",position:"Closed",phaseV:[227,218,230],phaseI:[120,155,113]}),
    A("SW-16","Feeder 16 breaker","Switch",600,465,"F-16",.994,76,190,{position:"Closed",phaseV:[229,230,231],phaseI:[93,94,95]}),
    A("LS-12","Feeder 12 line section","Line section",735,135,"SW-12",.928,85,230,{status:"critical",length:280,drop:3.6,phaseV:[219,213,217],phaseI:[120,155,113],neutral:35,imbalance:19.8,source:"Estimated"}),
    A("LS-16","Feeder 16 line section","Line section",735,465,"SW-16",.989,65,190,{length:220,drop:.5,phaseV:[227,228,229],phaseI:[93,94,95],neutral:2,imbalance:1.1,source:"Estimated"}),
    A("H-R01","Residence R01","Residential load",930,60,"LS-12",.946,68,6,{status:"critical",phase:"R",phaseV:[217.6,null,null],phaseI:[29,null,null],pf:.95}),
    A("H-Y01","Residence Y01","Residential load",930,195,"LS-12",.926,82,8,{status:"critical",phase:"Y",phaseV:[null,213,null],phaseI:[null,40,null],pf:.94,readingAge:"8 min · stale; sensor offline"}),
    A("PV-B01","Rooftop solar inverter","Solar inverter",930,315,"LS-12",1.015,55,-5,{phase:"B",phaseV:[null,null,233.5],phaseI:[null,null,21.4],pf:1,generation:5,flow:"Reverse / export"}),
    A("VR-16","Voltage regulator","Voltage control",865,465,"LS-16",.993,65,190,{tap:1,source:"Simulated",phaseV:[228,229,230],phaseI:[93,94,95]}),
    A("FAC-01","Three-phase factory","Factory",1050,405,"VR-16",.989,72,145,{phaseV:[227,228,229],phaseI:[219,220,221],pf:.96}),
    A("H-B02","Residence B02","Residential load",1050,535,"VR-16",.984,62,5,{phase:"B",phaseV:[null,null,226.3],phaseI:[null,null,23.5],pf:.94}),
    A("TIE-01","Normally open feeder tie","Switch",600,300,null,null,0,0,{position:"Normally open",status:"open",phase:"R/Y/B",source:"Simulated"})
  ];
  // Every electrical value is illustrative; sample loads represent selected endpoints, not a full load-flow model.
  const edges=[...assets.filter(n=>n.parent).map(n=>({from:n.parent,to:n.id,reverse:n.flow?.startsWith("Reverse")})),{from:"F-12",to:"TIE-01",open:true},{from:"TIE-01",to:"F-16",open:true}];
  const incidents=[
    {id:"INC-104",title:"Feeder 12 undervoltage",severity:"critical",kind:"Alarm",source:"Measured",location:"Colombo North · F-12",assets:["LS-12","H-R01","H-Y01"],time:"18:20",symptom:"Minimum endpoint voltage 0.926 p.u.",history:[.984,.975,.963,.951,.938,.926],consequence:"Possible degraded supply quality at the affected loads.",cause:"Illustrative hypotheses: high feeder loading and unequal phase demand.",recommendation:"Review a previously simulated load-balancing scenario in the Workbench. Verification and approval are required; no solution is certified by this fixture."},
    {id:"INC-103",title:"Transformer loading warning",severity:"warning",kind:"Alarm",source:"Measured",location:"Colombo North · T-04",assets:["T-04","F-12"],time:"18:10",symptom:"T-04 loading 92%; temperature 78 °C.",history:[72,75,81,86,89,92],consequence:"Potential thermal stress if high loading persists.",cause:"Illustrative hypothesis: evening demand concentration.",recommendation:"Evaluate load transfer in a simulated scenario; check all downstream limits."},
    {id:"INC-102",title:"Feeder phase imbalance",severity:"warning",kind:"Alarm",source:"Estimated",location:"Feeder 12",assets:["F-12","LS-12"],time:"18:00",symptom:"Sample maximum current deviation from phase mean: 19.8%.",history:[7,9,11,14,17,19.8],consequence:"Potential neutral current and additional losses.",cause:"Illustrative hypothesis: unequal single-phase demand.",recommendation:"Review a phase balancing strategy in the Workbench."},
    {id:"INC-101",title:"Evening overload risk",severity:"warning",kind:"Prediction",source:"AI-predicted",location:"Transformer T-04",assets:["T-04"],time:"17:55",symptom:"Synthetic forecast: loading may reach 99% at 19:00.",history:[83,87,91,94,97,99],consequence:"Potential loading limit exceedance if demand increases.",cause:"Illustrative forecast based on rising demand; no actual AI model is connected.",recommendation:"Investigate demand and compare candidate scenarios before requesting approval."},
    {id:"INC-100",title:"Device communication fault",severity:"critical",kind:"Fault",source:"Measured",location:"Residence Y01 sensor",assets:["H-Y01"],time:"17:45",symptom:"Sensor heartbeat absent; timestamp is stale.",history:[0,1,1,2,4,8],consequence:"Reduced confidence in local measurements.",cause:"Illustrative hypotheses: loss of power or communication link.",recommendation:"Inspect device diagnostics and verify measurements; do not issue grid commands."}
  ];
  const sensors=[
    {id:"M-T04",asset:"T-04",state:"Online",age:"4 s",measured:228,estimated:229,cal:"2026-11-10",due:"2027-05-10",quality:"Normal"},
    {id:"M-T05",asset:"T-05",state:"Online",age:"3 s",measured:230,estimated:231,cal:"2026-11-10",due:"2027-05-10",quality:"Normal"},
    {id:"M-L12",asset:"LS-12",state:"Delayed",age:"95 s",measured:219,estimated:216,cal:"2026-06-01",due:"2026-12-01",quality:"Stale / calibration due"},
    {id:"M-HY01",asset:"H-Y01",state:"Offline",age:"8 min",measured:null,estimated:213,cal:"2026-09-22",due:"2027-03-22",quality:"Missing reading"},
    {id:"M-PVB",asset:"PV-B01",state:"Online",age:"5 s",measured:234,estimated:226,cal:"2026-10-11",due:"2027-04-11",quality:"Abnormal residual"},
    {id:"M-F16",asset:"F-16",state:"Online",age:"4 s",measured:229,estimated:230,cal:"2026-07-20",due:"2027-01-20",quality:"Normal"}
  ];
  const frames=[
    {time:"17:00",description:"Pre-incident reference",factor:.78,low:.982,imbalance:8,incidentIds:[]},
    {time:"17:45",description:"Communication fault appears",factor:.88,low:.965,imbalance:12,incidentIds:["INC-100"]},
    {time:"18:00",description:"Phase imbalance develops",factor:.94,low:.951,imbalance:17,incidentIds:["INC-100","INC-101","INC-102"]},
    {time:"18:20",description:"Latest sample · undervoltage detected",factor:1,low:.928,imbalance:19.8,incidentIds:incidents.map(i=>i.id)}
  ];
  function snapshot(index=frames.length-1){
    const f=frames[index];
    return assets.map(n=>{
      if(index===frames.length-1)return {...n};
      const impacted=["T-04","B-04","F-12","SW-12","LS-12","H-R01","H-Y01"].includes(n.id);
      if(!impacted)return {...n};
      const voltage=n.voltage==null?null:Number((n.voltage+(f.low-.928)).toFixed(3));
      const load=Math.round(n.load*f.factor);
      const phaseV=n.phaseV?.map(v=>v==null?null:Number((v+(f.low-.928)*230).toFixed(1)));
      const phaseI=n.phaseI?.map(v=>v==null?null:Math.round(v*f.factor));
      return {...n,voltage,load,phaseV,phaseI,neutral:n.neutral==null?null:Math.round(n.neutral*f.factor),imbalance:n.imbalance==null?null:f.imbalance,kw:Math.round(n.kw*f.factor),status:voltage<.95?"critical":load>=90?"warning":"normal",source:"Simulated"};
    });
  }
  const series={
    "24h":{labels:["00:00","04:00","08:00","12:00","16:00","18:00","20:00"],saifi:[0,.01,.01,.02,.01,.03,.02],saidi:[0,.02,.03,.04,.02,.07,.04],loss:[14,12,16,20,24,29,26],loading:[53,48,65,74,82,94,92],violations:[0,0,1,0,1,4,3],imbalance:[5,6,8,9,12,17,19.8],faults:[0,0,1,0,0,1,1],restore:[0,0,42,0,0,35,28]},
    "7d":{labels:["Fri","Sat","Sun","Mon","Tue","Wed","Thu"],saifi:[.04,.03,.02,.06,.04,.08,.06],saidi:[.08,.06,.03,.12,.10,.19,.13],loss:[123,115,101,129,142,156,148],loading:[81,71,68,79,87,96,92],violations:[1,0,0,1,2,4,3],imbalance:[9,8,7,10,13,17,19.8],faults:[1,0,0,2,1,3,1],restore:[45,0,0,38,42,35,28]},
    "30d":{labels:["Days 1–5","6–10","11–15","16–20","21–25","26–29","Day 30"],saifi:[.16,.11,.12,.22,.19,.25,.06],saidi:[.29,.23,.25,.42,.38,.51,.13],loss:[510,498,525,583,622,532,148],loading:[70,76,73,80,88,96,92],violations:[1,2,1,3,4,6,3],imbalance:[8,10,12,11,13,17,19.8],faults:[3,2,2,4,3,5,1],restore:[55,49,50,42,37,35,28]}
  };
  const events=[
    {time:"17:00",type:"Telemetry",actor:"Sample grid monitor",text:"Reference snapshot recorded.",source:"Simulated"},
    {time:"17:45",type:"Incident",actor:"Sample device monitor",text:"M-HY01 communication missing; INC-100 created.",source:"Measured"},
    {time:"17:55",type:"Prediction",actor:"Mock AI",text:"INC-101 overload risk example.",source:"AI-predicted"},
    {time:"18:00",type:"Incident",actor:"Sample grid monitor",text:"INC-102 phase imbalance detected.",source:"Estimated"},
    {time:"18:10",type:"Incident",actor:"Sample grid monitor",text:"INC-103 transformer warning.",source:"Measured"},
    {time:"18:20",type:"Incident",actor:"Sample grid monitor",text:"INC-104 undervoltage event.",source:"Measured"},
    {time:"18:20",type:"Recommendation",actor:"Mock recommendation",text:"Load-balancing candidate listed for review; not verified.",source:"AI-predicted"}
  ];
  // Separate representative phase-voltage history, normalized to nominal phase voltage.
  const phaseProfiles={
    "24h":{R:[1.01,1.01,1.00,.99,.97,.954,.946],Y:[1.00,1.005,.99,.982,.962,.940,.926],B:[1.015,1.017,1.008,.999,.987,.976,.972]},
    "7d":{R:[.995,1.002,1.01,.99,.977,.954,.946],Y:[.984,.995,1.001,.979,.966,.940,.926],B:[1.005,1.011,1.012,1.001,.991,.976,.972]},
    "30d":{R:[1.001,1.005,.999,.990,.977,.954,.946],Y:[.993,.989,.985,.978,.964,.940,.926],B:[1.012,1.009,1.004,.999,.986,.976,.972]}
  };
  window.LankaGridMonitoringData={phaseProfiles,assets,edges,snapshot,frames,incidents,sensors,series,events,statusLabels:{normal:"Normal",warning:"Warning",critical:"Critical",open:"Normally open"},reliability:{labels:["Aug","Sep","Oct","Nov"],values:[1.85,1.61,1.54,1.42]},limits:{voltageMin:.95,voltageMax:1.05,loading:90}};
})();
