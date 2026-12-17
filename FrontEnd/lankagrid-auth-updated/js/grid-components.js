// Reusable SVG chart and network components; no backend or external libraries.
(() => {
  const NS="http://www.w3.org/2000/svg";
  const el=(tag,props={},content)=>{const n=document.createElementNS(NS,tag);Object.entries(props).forEach(([k,v])=>n.setAttribute(k,v));if(content!==undefined)n.textContent=content;return n;};
  const add=(parent,tag,props,text)=>{const n=el(tag,props,text);parent.append(n);return n;};
  function chart(host,{labels,values,min=0,max,unit="",type="line",threshold,color="var(--app-primary)",format=v=>Number(v.toFixed(2)).toString(),name="Trend",selectedIndex=-1,detailLabels=labels}){
    if(!host)return;
    max=max??Math.max(1,...values.filter(v=>v!=null))*1.15;
    if(max<=min)max=min+1;
    const w=440,h=190,left=49,right=14,top=13,bottom=31;
    const pw=w-left-right,ph=h-top-bottom;
    const x=i=>left+(type==="bar"?(i+.5)*pw/values.length:i*pw/Math.max(1,values.length-1));
    const y=v=>top+(max-v)/(max-min)*ph;
    const svg=el("svg",{viewBox:`0 0 ${w} ${h}`,role:"img","aria-label":name+" ("+unit+"): "+labels.map((label,i)=>label+" "+(values[i]==null?"not applicable":format(values[i]))).join(", ")});
    for(let i=0;i<=4;i++){
      const v=min+(max-min)*i/4, yy=y(v);
      add(svg,"line",{x1:left,y1:yy,x2:w-right,y2:yy,class:"gm-gridline"});
      add(svg,"text",{x:left-8,y:yy+4,"text-anchor":"end",class:"gm-axis"},format(v));
    }
    if(threshold!==undefined && threshold>=min && threshold<=max){
      add(svg,"line",{x1:left,y1:y(threshold),x2:w-right,y2:y(threshold),class:"gm-threshold"});
    }
    if(selectedIndex>=0&&selectedIndex<values.length)add(svg,"line",{x1:x(selectedIndex),x2:x(selectedIndex),y1:top,y2:h-bottom,class:"gm-selected-guide"});
    if(type==="line"){
      const path=values.map((v,i)=>v==null?"":(i===0||values[i-1]==null?"M":"L")+x(i)+" "+y(v)).join(" ");
      add(svg,"path",{d:path,fill:"none",stroke:color,"stroke-width":2.6,"stroke-linejoin":"round","stroke-linecap":"round"});
      values.forEach((v,i)=>{if(v==null)return;const dot=add(svg,"circle",{cx:x(i),cy:y(v),r:i===selectedIndex?5.5:3.5,fill:color,class:"gm-chart-point",tabindex:0});add(dot,"title",{},detailLabels[i]+": "+format(v)+" "+unit);});
    } else {
      values.forEach((v,i)=>{if(v==null)return;const width=Math.min(34,pw/values.length*.55);const bar=add(svg,"rect",{x:x(i)-width/2,y:y(v),width,height:Math.max(0,y(min)-y(v)),rx:3,fill:color,opacity:selectedIndex<0||i===selectedIndex?1:.58,tabindex:0,class:"gm-chart-point"});add(bar,"title",{},detailLabels[i]+": "+format(v)+" "+unit);});
    }
    labels.forEach((s,i)=>add(svg,"text",{x:x(i),y:h-10,"text-anchor":i===0&&type==="line"?"start":i===labels.length-1&&type==="line"?"end":"middle",class:"gm-axis"},s));
    host.replaceChildren(svg);
  }
  // Multi-phase voltage chart. Series retain R/Y/B colours; dashed limit lines.
  function phaseChart(host,{labels,profiles,min=.9,max=1.06,limits=[.95,1.05],selectedIndex=-1,detailLabels=labels}){
    const w=440,h=190,l=49,r=14,t=13,b=31,pw=w-l-r,ph=h-t-b;
    const x=i=>l+i*pw/Math.max(1,labels.length-1),y=v=>t+(max-v)/(max-min)*ph;
    const svg=el("svg",{viewBox:`0 0 ${w} ${h}`,role:"img","aria-label":"Sample R, Y, B phase voltage profiles in per unit. "+Object.entries(profiles).map(([p,v])=>p+": "+v.join(", ")).join("; ")});
    for(let i=0;i<=4;i++){const v=min+(max-min)*i/4;add(svg,"line",{x1:l,y1:y(v),x2:w-r,y2:y(v),class:"gm-gridline"});add(svg,"text",{x:l-7,y:y(v)+4,"text-anchor":"end",class:"gm-axis"},v.toFixed(2));}
    limits.forEach(v=>add(svg,"line",{x1:l,y1:y(v),x2:w-r,y2:y(v),class:"gm-threshold"}));
    if(selectedIndex>=0)add(svg,"line",{x1:x(selectedIndex),x2:x(selectedIndex),y1:t,y2:h-b,class:"gm-selected-guide"});
    const colors={R:"#e96772",Y:"#eab64b",B:"#65a4ff"};
    Object.entries(profiles).forEach(([p,values])=>{
      add(svg,"path",{d:"M"+values.map((v,i)=>x(i)+" "+y(v)).join(" L"),fill:"none",stroke:colors[p],"stroke-width":2.5});
      values.forEach((v,i)=>{const dot=add(svg,"circle",{cx:x(i),cy:y(v),r:i===selectedIndex?5:3,fill:colors[p],tabindex:0,class:"gm-chart-point"});add(dot,"title",{},p+" · "+detailLabels[i]+": "+v.toFixed(3)+" p.u.");});
    });
    labels.forEach((label,i)=>add(svg,"text",{x:x(i),y:h-10,"text-anchor":i===0?"start":i===labels.length-1?"end":"middle",class:"gm-axis"},label));
    host.replaceChildren(svg);
  }
  const icons={
    Substation:"M-13 11V-8h26v19M-17 11h34M-7-8v-6H7v6M0-6l-6 9H0l-2 7 8-10H0z",
    Transformer:"M-12-12v24M12-12v24M-12-8c13-10 13 10 0 0m0 8c13-10 13 10 0 0m0 8c13-10 13 10 0 0M12-8C-1-18-1 2 12-8m0 8C-1-10-1 10 12 0m0 8C-1-2-1 18 12 8",
    Feeder:"M0-15v30M-12-6h24M-8 2H8M-11-6v5M11-6v5M-8 2v5M8 2v5",
    "Household group":"M-15-1 0-14 15-1M-11-4v17h22V-4M-3 13V4h6v9",
    "Residential load":"M-15-1 0-14 15-1M-11-4v17h22V-4M-3 13V4h6v9",
    Bus:"M-16-8h32v4h-32zm0 8h32v4h-32zm0 8h32v4h-32z",
    Switch:"M-16 0h8m16 0h8M-8 0 7-9M-8 0h.01M8 0h.01",
    "Line section":"M-17 7h34M-17 0h34M-17-7h34",
    "Solar inverter":"M-15-9H15L11 9h-30zM-5-9-9 9M5-9 1 9M-17 0h30M-2 9v6",
    "Voltage control":"M-14-11h28v22h-28zM-8 5 0-4l8 9M0-4v-4M-7 11v4M7 11v4",
    Factory:"M-15 13V-3l8-6v7l8-7v7l8-7v22zM9-9v-5h5v27M-10 5h3m4 0h3m4 0h3"

  };
  function network(host,{nodes,edges,selectedId="F-12",filter="all",onSelect=()=>{},interactive=true,width=1120,height=620}={}){
    let zoom=1,selected=selectedId,drag=null,panX=0,panY=0;
    const svg=el("svg",{viewBox:`0 0 ${width} ${height}`,role:"group","aria-label":"Illustrative 11 kV / 400 V distribution network",class:"gm-network-svg"});
    svg.style.aspectRatio=width+"/"+height;
    const layer=add(svg,"g",{});
    const graphEdges=edges||nodes.filter(n=>n.parent).map(n=>({from:n.parent,to:n.id}));
    const cols=[[65,"11 kV"],[205,"Transformers"],[340,"400 V buses"],[470,"Feeders"],[600,"Switches"],[735,"Line sections"],[930,"Loads / generation"]];
    cols.forEach(([x,label])=>add(layer,"text",{x,y:22,"text-anchor":"middle",class:"gm-axis gm-network-heading"},label));
    for(const edge of graphEdges){
      const p=nodes.find(n=>n.id===edge.from),n=nodes.find(n=>n.id===edge.to);if(!p||!n)continue;
      const middle=(p.x+n.x)/2,dir=n.x>=p.x?1:-1;
      const route=edge.open?`M${p.x} ${p.y+25*Math.sign(n.y-p.y)} V${(p.y+n.y)/2} H${n.x} V${n.y-25*Math.sign(n.y-p.y)}`:`M${p.x+29*dir} ${p.y} H${middle} V${n.y} H${n.x-29*dir}`;
      add(layer,"path",{d:route,class:"gm-edge "+(edge.open?"gm-edge-open":edge.reverse?"gm-edge-reverse":n.status==="critical"?"edge-critical":""),fill:"none"});
      if(edge.reverse){add(layer,"text",{x:middle+6,y:n.y-11,class:"gm-axis gm-reverse-label"},"← export");}
    }
    const groups=new Map();
    nodes.forEach(n=>{
      const v=n.voltage==null?"Open":n.voltage.toFixed(3)+" p.u.";
      const g=add(layer,"g",{transform:`translate(${n.x} ${n.y})`,class:"gm-node "+n.status+(filter!=="all"&&filter!==n.status?" dimmed":""),...(interactive?{role:"button",tabindex:0,"aria-label":`${n.id} ${n.name}, ${n.status}, ${v}`}:{})});
      groups.set(n.id,g);
      add(g,"title",{},`${n.id} · ${n.name}\n${v} · ${n.load}% loading\nSample ${n.source||"simulated"}`);
      add(g,"rect",{x:-29,y:-25,width:58,height:50,rx:8,class:"gm-node-box"});
      const shape=n.type==="Switch"&&n.position==="Closed"?"M-16 0h32":icons[n.type]||icons.Feeder;
      add(g,"path",{d:shape,fill:"none",class:"gm-node-icon"});
      if(n.phase){const phases=["R","Y","B"].filter(p=>n.phase.includes(p));phases.forEach((p,i)=>add(g,"circle",{cx:(i-(phases.length-1)/2)*8,cy:19,r:2.5,class:"gm-phase-"+p}));}
      add(g,"text",{x:0,y:40,"text-anchor":"middle",class:"gm-node-id"},n.id);
      add(g,"text",{x:0,y:54,"text-anchor":"middle",class:"gm-axis"},v);
      function choose(){selected=n.id;syncSelection();onSelect(n);}
      if(interactive){g.addEventListener("click",choose);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose();}});}
    });
    function syncSelection(){groups.forEach((g,id)=>{g.classList.toggle("selected",id===selected);if(interactive)g.setAttribute("aria-pressed",String(id===selected));});}
    function applyView(){svg.setAttribute("viewBox",`${(width-width/zoom)/2+panX} ${(height-height/zoom)/2+panY} ${width/zoom} ${height/zoom}`);}
    host.replaceChildren(svg);syncSelection();
    if(interactive){
      svg.addEventListener("pointerdown",e=>{if(e.target.closest(".gm-node"))return;const rect=svg.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,px:panX,py:panY,scale:Math.max(width/rect.width,height/rect.height)/zoom};svg.setPointerCapture(e.pointerId);});
      svg.addEventListener("pointermove",e=>{if(!drag)return;panX=drag.px-(e.clientX-drag.x)*drag.scale;panY=drag.py-(e.clientY-drag.y)*drag.scale;applyView();});
      for(const event of ["pointerup","pointercancel"])svg.addEventListener(event,()=>{drag=null;});
    }
    return {zoomBy(delta){zoom=Math.max(.75,Math.min(2.5,zoom+delta));applyView();return Math.round(zoom*100);},reset(){zoom=1;panX=panY=0;applyView();return 100;},select(id){const n=nodes.find(n=>n.id===id);if(n){selected=id;syncSelection();onSelect(n);}},setFilter(value){groups.forEach((g,id)=>g.classList.toggle("dimmed",value!=="all"&&nodes.find(n=>n.id===id).status!==value));}};
  }
  window.LankaGridComponents={chart,phaseChart,network};
})();
