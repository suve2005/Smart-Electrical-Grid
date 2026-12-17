// Grid Operations controllers. All data and historical frames are synthetic.
(() => {
  const $=id=>document.getElementById(id);
  const D=window.LankaGridMonitoringData,C=window.LankaGridComponents;
  const esc=v=>String(v??"—").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const fmt=(v,d=1)=>v==null?"—":Number(v).toFixed(d);
  const state=n=>`<span class="gm-state gm-${n.status}"><i class="gm-dot"></i>${D.statusLabels[n.status]}</span>`;
  const source=s=>`<span class="gm-source gm-source-${s.toLowerCase().replace(/[^a-z]/g,"-")}">Sample ${esc(s.toLowerCase())}</span>`;
  const row=(k,v)=>`<div class="gm-detail-line"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`;
  const kpi=(label,value,note,tone="")=>`<article class="panel gm-kpi"><div class="gm-kpi-head">${label}</div><div class="gm-kpi-value ${tone}">${value}</div><div class="gm-kpi-note">${note}</div></article>`;
  function sensorTone(s){return s==="Online"?"gm-normal":s==="Delayed"?"gm-warning":"gm-critical";}
  function sensorState(s){return `<span class="gm-state ${sensorTone(s)}"><i class="gm-dot"></i>${esc(s)}</span>`;}
  const query=new URLSearchParams(window.location?.search||"");
  const badge=(label,value,tone="")=>`<div class="gm-inline-stat"><span>${esc(label)}</span><strong class="${tone}">${esc(value)}</strong></div>`;
  function bar(label,value,max,unit,tone="primary"){
    return `<div class="gm-viz-bar"><div><span>${esc(label)}</span><strong>${value==null?"—":fmt(value,1)+" "+unit}</strong></div><div class="gm-load-bar"><span style="width:${value==null?0:Math.min(100,Math.max(0,value/max*100))}%;background:var(--app-${tone})"></span></div></div>`;
  }
  function assetDetails(n,tab="overview",upstream){
    const line=(k,v,u="",d=1)=>v==null?"":row(k,Number.isFinite(v)?fmt(v,d)+(u?" "+u:""):v);
    const phases=["R","Y","B"], colors=["#e96772","#eab64b","#65a4ff"];
    const phaseTable=n.phaseV||n.phaseI?`<div class="gm-table-wrap"><table class="gm-table gm-phase-table"><thead><tr><th>Phase</th><th>V L-N</th><th>Current A</th></tr></thead><tbody>${phases.map((p,i)=>`<tr><td><i class="gm-dot gm-phase-${p.toLowerCase()}"></i> ${p}</td><td>${fmt(n.phaseV?.[i])}</td><td>${fmt(n.phaseI?.[i])}</td></tr>`).join("")}</tbody></table></div>`:"";
    function phaseBars(values,unit){
      if(!values||values.every(v=>v==null))return "";
      const max=Math.max(1,...values.filter(v=>v!=null))*1.12;
      return `<div class="gm-phase-columns" aria-label="Phase ${unit} comparison">${values.map((v,i)=>`<div><span>${v==null?"—":fmt(v,1)}</span><div class="gm-phase-track"><i style="height:${v==null?0:v/max*100}%;background:${colors[i]}"></i></div><strong style="color:${colors[i]}">${phases[i]}</strong></div>`).join("")}</div>`;
    }
    const overview=`<div class="gm-asset-metrics">${badge("Voltage",n.voltage==null?"Open":fmt(n.voltage,3)+" p.u.")}${badge("Active power",fmt(n.kw,0)+" kW")}${badge("Power factor",n.pf==null?"—":fmt(n.pf,2))}${badge("Phase",n.phase)}</div>${n.position==="Normally open"?"":bar("Rated loading",n.load,120,"% ",n.load>100?"red":n.load>=90?"amber":"green")}${row("Power flow",n.flow||(n.position==="Normally open"?"No through-flow":"Forward / consumption"))}${line("Voltage deviation",n.voltage==null?null:(n.voltage-1)*100,"%")}${n.readingAge?row("Reading age",n.readingAge):""}`;
    const phase=`${n.phaseV||n.phaseI?`<h4 class="gm-subheading">Phase voltage (V L-N)</h4>${phaseBars(n.phaseV,"voltage")}<h4 class="gm-subheading">Phase current (A)</h4>${phaseBars(n.phaseI,"current")}${phaseTable}`:"<p class='gm-support'>Phase measurements not supplied for this sample asset.</p>"}${line("Neutral current",n.neutral,"A")}${line("Phase imbalance",n.imbalance,"%")}`;
    const diag=`${n.nominal?row("Nominal voltage",n.nominal+" V"):""}${line("Temperature",n.temp,"°C")}${line("Tap position",n.tap,"",0)}${line("Line length",n.length,"m",0)}${n.drop!=null?`<h4 class="gm-subheading">Line voltage drop</h4><div class="gm-drop-viz"><span>Upstream<br><strong>${fmt(upstream?.voltage,3)} p.u.</strong></span><strong>↘</strong><span>Downstream<br><strong>${fmt(n.voltage,3)} p.u.</strong></span></div><p class="gm-chart-note">Reference drop: ${fmt(n.drop,1)}% · sample</p>`:""}${line("PV generation",n.generation,"kW")}${n.position?row("Switch position",n.position):""}${n.readingAge?row("Reading age",n.readingAge):""}${row("Upstream asset",n.parent||"—")}<p class="gm-support">Sample parameters, not a calibrated load-flow model.</p>`;
    $("gm-asset-details").innerHTML=`<h3 class="gm-node-name">${esc(n.name)}</h3><div class="gm-node-type">${n.id} · ${n.type}</div><div class="gm-detail-badges">${state(n)}${source(n.source)}</div><div class="gm-mini-tabs" role="group" aria-label="Asset detail sections">${[["overview","Overview"],["phases","Phases"],["diagnostics","Diagnostics"]].map(([id,name])=>`<button data-inspector-tab="${id}" aria-pressed="${tab===id}">${name}</button>`).join("")}</div><div class="gm-inspector-content">${tab==="phases"?phase:tab==="diagnostics"?diag:overview}</div>`;
  }
  function previewAsset(n){
    $("gm-asset-details").innerHTML=`<div><strong>${n.id} · ${esc(n.name)}</strong><div class="panel-subtitle">${n.voltage==null?"Normally open":fmt(n.voltage,3)+" p.u."} · ${fmt(n.load,0)}% loading</div></div>${state(n)}<a class="btn" href="digital-twin.html?asset=${encodeURIComponent(n.id)}">Inspect asset →</a>`;
  }
  function networkController({twin=false}={}){
    let selected=D.assets.some(n=>n.id===query.get("asset"))?query.get("asset"):"F-12",index=D.frames.length-1,nodes=D.snapshot(index),diagram,interval,inspectorTab="overview",view="inventory",onFrame=()=>{};
    const filter=$("gm-filter"),search=$("gm-search");
    function inventory(){
      if(!twin)return;
      const q=search.value.trim().toLowerCase();
      const visible=nodes.filter(n=>(filter.value==="all"||filter.value===n.status)&&(!q||[n.id,n.name,n.type].some(s=>s.toLowerCase().includes(q))));
      $("gm-asset-count").textContent=visible.length+" of "+nodes.length+" sample assets";
      $("gm-asset-rows").innerHTML=visible.length?visible.map(n=>`<tr class="${selected===n.id?"is-selected":""}"><td><button type="button" data-asset="${n.id}">${n.id}</button> · ${esc(n.name)}</td><td>${esc(n.type)}</td><td>${n.phase}</td><td>${fmt(n.voltage,3)}</td><td>${fmt(n.load,0)}</td><td>${fmt(n.kw,0)}</td><td>${source(n.source)}</td><td>${state(n)}</td></tr>`).join(""):'<tr><td colspan="8">No matching assets.</td></tr>';
    }
    function select(n){selected=n.id;if(twin)assetDetails(n,inspectorTab,nodes.find(a=>a.id===n.parent));else previewAsset(n);inventory();}
    function draw(){
      nodes=D.snapshot(index);
      diagram=C.network($("gm-network"),{nodes,edges:D.edges,selectedId:selected,filter:filter?.value||"all",onSelect:select});
      $("gm-zoom").textContent="100%";
      select(nodes.find(n=>n.id===selected)||nodes[0]);
      if(twin){
        $("gm-frame").value=index;
        const f=D.frames[index];
        $("gm-frame-label").textContent="17 Dec 2026 · "+f.time+" · "+f.description+" · "+f.incidentIds.length+" sample incidents";
        $("gm-network-note").textContent="Snapshot "+f.time+" · Select asset or drag to pan";
        $("gm-prev").disabled=index===0;$("gm-next").disabled=index===D.frames.length-1;
        $("gm-events").innerHTML=D.events.filter(e=>e.time<=f.time||(index===D.frames.length-1&&e.type==="Recommendation")).map(e=>`<tr><td>${e.time}</td><td>${esc(e.type)}</td><td>${esc(e.actor)}</td><td>${source(e.source)}</td><td class="gm-wrap-cell">${esc(e.text)}</td></tr>`).join("");
      }
    }
    const zoom=v=>$("gm-zoom").textContent=v+"%";
    $("gm-zoom-in").addEventListener("click",()=>zoom(diagram.zoomBy(.25)));
    $("gm-zoom-out").addEventListener("click",()=>zoom(diagram.zoomBy(-.25)));
    $("gm-reset").addEventListener("click",()=>zoom(diagram.reset()));
    if(twin){
      function switchView(next){view=next;document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===next)));["inventory","incidents","events"].forEach(v=>$("gm-view-"+v).hidden=v!==next);}
      document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
      $("gm-asset-details").addEventListener("click",e=>{const b=e.target.closest("[data-inspector-tab]");if(b){inspectorTab=b.dataset.inspectorTab;const n=nodes.find(n=>n.id===selected);assetDetails(n,inspectorTab,nodes.find(a=>a.id===n.parent));}});
      onFrame=incidentController({snapshot:()=>D.frames[index],selectAsset:id=>{diagram.select(id);$("gm-network").scrollIntoView({block:"center",behavior:"smooth"});}});
      switchView(query.get("incident")||query.get("view")==="incidents"?"incidents":query.get("view")==="events"?"events":"inventory");
      function stop(){if(interval){clearInterval(interval);interval=null;}$("gm-play").textContent="Play";}
      function setFrame(n){index=Math.max(0,Math.min(n,D.frames.length-1));draw();onFrame();}
      $("gm-frame").addEventListener("input",()=>{stop();setFrame(Number($("gm-frame").value));});
      $("gm-prev").addEventListener("click",()=>{stop();setFrame(index-1);});
      $("gm-next").addEventListener("click",()=>{stop();setFrame(index+1);});
      $("gm-latest").addEventListener("click",()=>{stop();setFrame(D.frames.length-1);});
      $("gm-play").addEventListener("click",()=>{if(interval){stop();return;}if(index===D.frames.length-1)setFrame(0);$("gm-play").textContent="Pause";interval=setInterval(()=>{setFrame(index+1);if(index===D.frames.length-1)stop();},1600);});
      filter.addEventListener("change",()=>{diagram.setFilter(filter.value);const first=nodes.find(n=>n.status===filter.value);if(first&&nodes.find(n=>n.id===selected)?.status!==filter.value)diagram.select(first.id);else inventory();});
      search.addEventListener("input",inventory);
      $("gm-asset-rows").addEventListener("click",e=>{const b=e.target.closest("[data-asset]");if(b){diagram.select(b.dataset.asset);$("gm-asset-rows").querySelector(`[data-asset="${b.dataset.asset}"]`)?.focus();}});
    }
    draw();if(twin)onFrame();return {select:id=>diagram.select(id)};
  }
  function incidentController({snapshot,selectAsset}){
    let selected=query.get("incident")||D.incidents[0].id,tab="evidence";
    const filter=$("gm-incident-filter");
    function render(){
      const set=D.incidents.filter(i=>snapshot().incidentIds.includes(i.id)&&(filter.value==="all"||i.kind===filter.value));
      if(!set.some(i=>i.id===selected))selected=set[0]?.id;
      $("gm-incidents").innerHTML=set.length?set.map(i=>`<button class="gm-alert gm-incident-btn ${selected===i.id?"is-selected":""}" data-incident="${i.id}" aria-pressed="${selected===i.id}"><span class="gm-alert-icon gm-${i.severity}">!</span><span><strong>${esc(i.title)}</strong><span class="gm-alert-text">${esc(i.location)} · ${i.kind}</span></span></button>`).join(""):"<p class='gm-support'>No incidents in the selected snapshot/filter.</p>";
      const i=set.find(i=>i.id===selected);
      if(!i){$("gm-incident-details").innerHTML="<p class='gm-support'>Select a later snapshot or change the filter.</p>";return;}
      const evidence=`<p class="gm-support">${esc(i.symptom)}</p><div class="gm-incident-assets">${i.assets.map(id=>`<button class="btn" data-inspect="${id}">${id} ↗</button>`).join("")}</div><h3 class="gm-subheading">Supporting history · sample</h3><div class="gm-chart" id="gm-incident-chart"></div>`;
      const causes=`<h3 class="gm-subheading">Possible root causes</h3><p class="gm-support">${esc(i.cause)}</p><h3 class="gm-subheading">Predicted consequences</h3><p class="gm-support">${esc(i.consequence)}</p>`;
      const action=`<div class="gm-recommend"><h3 class="gm-subheading">Candidate for review</h3><p>${esc(i.recommendation)}</p><a class="btn" href="workbench.html">Open Engineering Workbench →</a></div>`;
      $("gm-incident-details").innerHTML=`<h3 class="gm-node-name">${esc(i.title)}</h3><div class="gm-node-type">${i.id} · ${esc(i.location)} · ${i.time}</div><div class="gm-detail-badges">${source(i.source)}<span class="gm-state gm-${i.severity}">${i.severity}</span></div><div class="gm-mini-tabs" role="group" aria-label="Incident detail sections">${[["evidence","Evidence"],["causes","Causes & impact"],["action","Recommendation"]].map(([id,n])=>`<button data-incident-tab="${id}" aria-pressed="${tab===id}">${n}</button>`).join("")}</div>${tab==="evidence"?evidence:tab==="causes"?causes:action}`;
      if(tab==="evidence"){const meta={"INC-104":{unit:"p.u.",min:.9,max:1.02},"INC-103":{unit:"%",max:100},"INC-102":{unit:"%",max:25},"INC-101":{unit:"%",max:110},"INC-100":{unit:"min",max:10}}[i.id];C.chart($("gm-incident-chart"),{labels:["t−5","t−4","t−3","t−2","t−1","t"],values:i.history,name:i.title,...meta,color:"var(--app-amber)"});}
    }
    filter.addEventListener("change",render);
    $("gm-incidents").addEventListener("click",e=>{const b=e.target.closest("[data-incident]");if(b){selected=b.dataset.incident;tab="evidence";render();}});
    $("gm-incident-details").addEventListener("click",e=>{const b=e.target.closest("[data-inspect]"),t=e.target.closest("[data-incident-tab]");if(b)selectAsset(b.dataset.inspect);if(t){tab=t.dataset.incidentTab;render();}});
    return render;
  }
  function dashboard(){
    const assets=D.assets,inc=D.incidents;
    const alarms=inc.filter(i=>i.kind==="Alarm").length, predictions=inc.filter(i=>i.kind==="Prediction").length,faults=inc.filter(i=>i.kind==="Fault").length;
    const low=assets.filter(n=>n.voltage!=null&&(n.voltage<D.limits.voltageMin||n.voltage>D.limits.voltageMax)).length;
    const overload=assets.filter(n=>["Transformer","Feeder"].includes(n.type)&&n.load>100).length;
    const online=D.sensors.filter(s=>s.state==="Online").length;
    const imbalance=Math.max(...assets.map(n=>n.imbalance||0));
    $("gm-primary-kpis").innerHTML=[
      ["Network load",D.assets.find(n=>n.type==="Substation").kw+" kW","Sample measured · incoming power",""],
      ["Solar generation",D.assets.filter(n=>n.type==="Solar inverter").reduce((s,n)=>s+(n.generation||0),0)+" kW","Sample measured · rooftop PV","gm-normal"],
      ["SAIDI","1.42 h","Sample November · hours/customer",""],
      ["SAIFI","0.83","Sample November · interruptions/customer",""]
    ].map(a=>kpi(...a)).join("");
    $("gm-kpis").innerHTML=[
            ["Active alarms",alarms,"Voltage, loading and imbalance","gm-critical"],
      ["Predicted problems",predictions,"Sample AI prediction",""],
      ["Ongoing faults",faults,"Communication fault","gm-critical"],
      ["Voltage violations",low,"Assets outside 0.95–1.05 p.u.","gm-critical"],
      ["Phase imbalance",imbalance.toFixed(1)+"%","Max sample current deviation","gm-warning"],
      ["Overloaded feeders / TX",overload,"Rated loading above 100%","gm-critical"],
      ["Sensor connectivity",Math.round(online/D.sensors.length*100)+"%",online+" of "+D.sensors.length+" online","gm-warning"]
    ].map(([n,v,note,tone])=>`<div class="gm-condition-stat" title="${esc(note)}"><span>${n}</span><strong class="${tone}">${v}</strong></div>`).join("");
    networkController();
    $("gm-incidents").innerHTML=inc.map(i=>`<a class="gm-alert gm-incident-link" href="digital-twin.html?incident=${i.id}"><span class="gm-alert-icon gm-${i.severity}">${i.severity==="critical"?"!":"△"}</span><span><strong>${esc(i.title)}</strong><span class="gm-alert-text">${esc(i.location)} · ${i.kind}</span><span class="gm-alert-meta"><span class="gm-${i.severity}">${i.severity}</span><span>${i.time}</span></span></span></a>`).join("");
    $("gm-health-badge").innerHTML='<span class="gm-state gm-warning"><i class="gm-dot"></i> Degraded</span>';
    // The same synthetic frames used by Digital Twin playback drive this trend.
    const minVoltages=D.frames.map((_,index)=>Math.min(...D.snapshot(index).filter(n=>Number.isFinite(n.voltage)).map(n=>n.voltage)));
    const latest=minVoltages.at(-1),limit=D.limits.voltageMin;
    $("gm-voltage-latest").textContent=latest.toFixed(3);
    $("gm-voltage-latest").className=latest<limit?"gm-critical":"gm-normal";
    $("gm-voltage-limit").textContent=limit.toFixed(3);
    $("gm-voltage-condition").textContent=latest<limit?"Below lower limit":"At or above lower limit";
    $("gm-voltage-condition").className=latest<limit?"gm-critical":"gm-normal";
    C.chart($("gm-voltage-trend"),{labels:D.frames.map(f=>f.time),values:minVoltages,min:.90,max:1.05,threshold:limit,unit:"p.u.",name:"Minimum sample network voltage",color:"var(--app-blue)",format:v=>v.toFixed(3),selectedIndex:minVoltages.length-1});
    $("gm-device-summary").innerHTML=["Online","Delayed","Offline"].map(s=>`<span class="${sensorTone(s)}"><i class="gm-dot"></i> ${D.sensors.filter(d=>d.state===s).length} ${s}</span>`).join("");
  }
  const periods={
    "24h":{title:"17 Dec 2026 · 00:00–18:00 sample coverage",labels:["00:00","03:00","06:00","09:00","12:00","15:00","18:00"],details:["17 Dec · 00:00","17 Dec · 03:00","17 Dec · 06:00","17 Dec · 09:00","17 Dec · 12:00","17 Dec · 15:00","17 Dec · 18:00"]},
    "7d":{title:"11–17 Dec 2026",labels:["11 Dec","12 Dec","13 Dec","14 Dec","15 Dec","16 Dec","17 Dec"],details:["11 Dec 2026","12 Dec 2026","13 Dec 2026","14 Dec 2026","15 Dec 2026","16 Dec 2026","17 Dec 2026"]},
    "30d":{title:"18 Nov–17 Dec 2026",labels:["18 Nov","23 Nov","28 Nov","3 Dec","8 Dec","13 Dec","17 Dec"],details:["18–22 Nov 2026","23–27 Nov 2026","28 Nov–2 Dec 2026","3–7 Dec 2026","8–12 Dec 2026","13–16 Dec 2026","17 Dec 2026"]}
  };
  const metric={
    saifi:{name:"SAIFI",unit:"int./customer",dec:2,max:.3},saidi:{name:"SAIDI",unit:"h/customer",dec:2,max:.6},caidi:{name:"CAIDI",unit:"h/interruption",dec:2,max:3},
    loss:{name:"Energy loss",unit:"kWh",type:"bar"},loading:{name:"Transformer loading",unit:"%",max:120,threshold:90},
    violations:{name:"Voltage violations",unit:"events",type:"bar",max:8},imbalance:{name:"Phase imbalance",unit:"%",max:25,dec:1},
    faults:{name:"Fault frequency",unit:"events",type:"bar",max:6},restore:{name:"Mean restoration",unit:"min",max:60,type:"bar"}
  };
  function analytics(){
    let range="7d",point=6,view="charts",reliability="saidi",faultMetric="faults",data,period;
    function selectedMetric(key){const m=metric[key];const v=data[key][point];return `<div class="gm-inline-stat"><span>${m.name}</span><strong>${fmt(v,m.dec||0)} <small>${m.unit}</small></strong></div>`;}
    function selectedPhase(key){return badge(key+" phase",fmt(D.phaseProfiles[range][key][point],3)+" p.u.");}
    function chartFor(id,key){const m=metric[key];C.chart($(id),{...m,labels:period.labels,detailLabels:period.details,selectedIndex:point,values:data[key],format:v=>fmt(v,m.dec||0),color:key==="violations"||key==="faults"?"var(--app-red)":key==="loading"||key==="imbalance"?"var(--app-amber)":"var(--app-primary)"});}
    const toggle=(group,items,current)=>`<div class="gm-mini-tabs" role="group" aria-label="${group} metric">${items.map(key=>`<button data-${group}="${key}" aria-pressed="${key===current}">${metric[key].name}</button>`).join("")}</div>`;
    const card=(title,body,extra="")=>`<article class="panel gm-panel ${extra}"><h2 class="panel-title">${title}</h2>${body}</article>`;
    function render(){
      period=periods[range];const sample=D.series[range];
      data={...sample,restore:sample.restore.map((s,i)=>sample.faults[i]?s:null),caidi:sample.saidi.map((s,i)=>sample.saifi[i]?s/sample.saifi[i]:null)};
      $("gm-range-note").textContent=period.title;
      $("gm-selected-date").textContent="Selected: "+period.details[point];
      const select=$("gm-sample-point");select.innerHTML=period.details.map((d,i)=>`<option value="${i}">${esc(d)}</option>`).join("");select.value=String(point);
      document.querySelectorAll("[data-range]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.range===range)));
      document.querySelectorAll("[data-analytics-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.analyticsView===view)));
      $("gm-analytics").hidden=view!=="charts";$("gm-analytics-table").hidden=view!=="table";
      if(view==="table"){
        $("gm-analytics-rows").innerHTML=period.details.map((d,i)=>`<tr class="${i===point?"is-selected":""}"><td><button data-period="${i}">${esc(d)}</button></td>${Object.keys(metric).map(k=>`<td>${fmt(data[k][i],metric[k].dec||0)}</td>`).join("")}${["R","Y","B"].map(k=>`<td>${fmt(D.phaseProfiles[range][k][i],3)}</td>`).join("")}</tr>`).join("");return;
      }
      $("gm-analytics").innerHTML=[
        card("Voltage quality",`<div class="gm-analytics-stats">${["R","Y","B"].map(selectedPhase).join("")}</div><div class="gm-legend"><span><i class="gm-dot gm-phase-r"></i> R</span><span><i class="gm-dot gm-phase-y"></i> Y</span><span><i class="gm-dot gm-phase-b"></i> B</span><span>Dashed limits: 0.95–1.05 p.u.</span></div><div class="gm-chart" id="gm-phase-profile"></div><div class="gm-analytics-statline">${selectedMetric("violations")}</div><div class="gm-chart gm-short-chart" id="gm-chart-violations"></div>`,"gm-analytics-hero"),
        card("Asset loading",`<div class="gm-analytics-stats">${selectedMetric("loading")}</div><div class="gm-chart" id="gm-chart-loading"></div><h3 class="gm-subheading">Feeder loading · latest snapshot</h3><div id="gm-feeder-bars"></div>`),
        card("Reliability",`<div class="gm-analytics-stats">${["saifi","saidi","caidi"].map(selectedMetric).join("")}</div>${toggle("reliability-metric",["saidi","saifi","caidi"],reliability)}<div class="gm-chart" id="gm-chart-reliability"></div>`),
        card("Energy losses",`<div class="gm-analytics-stats">${selectedMetric("loss")}${badge("Sample-bucket total",fmt(data.loss.reduce((a,b)=>a+b,0),0)+" kWh")}</div><div class="gm-chart" id="gm-chart-loss"></div>`),
        card("Phase imbalance",`<div class="gm-analytics-stats">${selectedMetric("imbalance")}${badge("Range peak",fmt(Math.max(...data.imbalance),1)+"%")}</div><div class="gm-chart" id="gm-chart-imbalance"></div>`),
        card("Faults and restoration",`<div class="gm-analytics-stats">${selectedMetric("faults")}${selectedMetric("restore")}</div>${toggle("fault-metric",["faults","restore"],faultMetric)}<div class="gm-chart" id="gm-chart-fault"></div>`)
      ].join("");
      C.phaseChart($("gm-phase-profile"),{labels:period.labels,detailLabels:period.details,selectedIndex:point,profiles:D.phaseProfiles[range]});
      $("gm-feeder-bars").innerHTML=D.assets.filter(n=>n.type==="Feeder").map(n=>bar(n.id,n.load,120,"%",n.load>100?"red":"green")).join("");
      chartFor("gm-chart-violations","violations");chartFor("gm-chart-loading","loading");chartFor("gm-chart-reliability",reliability);chartFor("gm-chart-loss","loss");chartFor("gm-chart-imbalance","imbalance");chartFor("gm-chart-fault",faultMetric);
    }
    document.querySelectorAll("[data-range]").forEach(b=>b.addEventListener("click",()=>{range=b.dataset.range;point=periods[range].details.length-1;render();}));
    document.querySelectorAll("[data-analytics-view]").forEach(b=>b.addEventListener("click",()=>{view=b.dataset.analyticsView;render();}));
    $("gm-sample-point").addEventListener("change",()=>{point=Number($("gm-sample-point").value);render();});
    $("gm-analytics").addEventListener("click",e=>{const r=e.target.closest("[data-reliability-metric]"),f=e.target.closest("[data-fault-metric]");if(r){reliability=r.dataset.reliabilityMetric;render();}if(f){faultMetric=f.dataset.faultMetric;render();}});
    $("gm-analytics-rows").addEventListener("click",e=>{const b=e.target.closest("[data-period]");if(b){point=Number(b.dataset.period);render();}});
    render();
  }
  function devices(){
    let selected=D.sensors[0].id;
    const filter=$("gm-sensor-filter"),search=$("gm-sensor-search");
    const counts=["Online","Delayed","Offline"].map(s=>D.sensors.filter(n=>n.state===s).length),total=D.sensors.length,onlinePct=counts[0]/total*100,delayedPct=counts[1]/total*100;
    $("gm-device-kpis").innerHTML=`<article class="panel gm-panel gm-device-connectivity"><div><h2 class="panel-title">Communication health</h2><div class="panel-subtitle">Sample device snapshot</div><div class="gm-donut" style="background:conic-gradient(var(--app-green) 0 ${onlinePct}%,var(--app-amber) ${onlinePct}% ${onlinePct+delayedPct}%,var(--app-red) ${onlinePct+delayedPct}% 100%)"><div><strong>${Math.round(onlinePct)}%</strong><span>Online</span></div></div></div><div class="gm-device-legend">${["Online","Delayed","Offline"].map((s,i)=>`<div><span class="${sensorTone(s)}"><i class="gm-dot"></i> ${s}</span><strong>${counts[i]}</strong></div>`).join("")}</div></article><article class="panel gm-panel"><h2 class="panel-title">Data quality</h2><div class="gm-asset-metrics">${badge("Flagged sensors",D.sensors.filter(s=>s.quality!=="Normal").length,"gm-warning")}${badge("Missing readings",D.sensors.filter(s=>s.measured==null).length,"gm-critical")}${badge("Calibration overdue",D.sensors.filter(s=>s.due<"2026-12-17").length,"gm-warning")}${badge("Sample devices",total)}</div><p class="gm-chart-note">Status as of 17 Dec 2026 · 18:20 SLST</p></article>`;
    function render(){
      const q=search.value.toLowerCase().trim();
      const set=D.sensors.filter(s=>(filter.value==="all"||s.state===filter.value)&&(!q||(s.id+" "+s.asset+" "+s.quality).toLowerCase().includes(q)));
      $("gm-sensor-count").textContent=set.length+" of "+D.sensors.length+" sample devices";
      $("gm-sensor-rows").innerHTML=set.length?set.map(s=>`<tr class="${s.id===selected?"is-selected":""}"><td><button data-device="${s.id}">${s.id}</button> · ${s.asset}</td><td>${sensorState(s.state)}</td><td>${s.age}</td><td>${esc(s.quality)}</td><td>${s.due}${s.due<"2026-12-17"?" · Due":""}</td></tr>`).join(""):'<tr><td colspan="5">No matching devices.</td></tr>';
    }
    function detail(s){
      selected=s.id;
      const max=Math.max(s.measured||0,s.estimated||0,240);
      $("gm-device-details").innerHTML=`<h3 class="gm-node-name">${s.id}</h3><div class="gm-node-type">Asset ${s.asset}</div>${sensorState(s.state)}<div class="gm-asset-metrics">${badge("Last reading",s.age)}${badge("Residual",s.measured==null?"Unavailable":fmt(s.measured-s.estimated,0)+" V")}</div><h3 class="gm-subheading">Voltage comparison</h3>${bar("Measured (sample)",s.measured,max,"V","blue")}${bar("Estimated (sample)",s.estimated,max,"V","primary")}<div class="gm-recommend"><strong>Quality: ${esc(s.quality)}</strong><div class="panel-subtitle">${s.measured==null?"No measurement is substituted for the missing value.":"Residual = measured minus estimated."}</div></div><h3 class="gm-subheading">Calibration</h3>${row("Last calibration",s.cal)}${row("Calibration due",s.due)}${s.due<"2026-12-17"?'<p class="gm-warning">Calibration overdue in sample.</p>':""}<p class="gm-node-description">Sample diagnostics only; no device control.</p>`;
      render();
    }
    filter.addEventListener("change",render);search.addEventListener("input",render);
    $("gm-sensor-rows").addEventListener("click",e=>{const b=e.target.closest("[data-device]");if(b)detail(D.sensors.find(s=>s.id===b.dataset.device));});
    detail(D.sensors[0]);
  }
  const page=document.body.dataset.gridPage;
  if(page==="dashboard")dashboard();
  if(page==="analytics")analytics();
  if(page==="twin")networkController({twin:true});
  if(page==="devices")devices();
})();
