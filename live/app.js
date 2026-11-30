'use strict';
const $ = id => document.getElementById(id);
const flow = {
  synthesis: ['Logic synthesis','Verilator · Yosys · OpenSTA','Read and check RTL, map logic to SKY130 standard cells, then analyze the mapped paths with the supplied clock.','Inspect the mapped Verilog. Which library cells store state? Read the cell count and pre-layout setup slack.','Turn the circuit instructions in your Verilog file into a list of small parts, such as gates and registers. A register remembers a value.','Open the mapped netlist and find a register cell.'],
  floorplan: ['Floorplan & power','OpenROAD · I/O placement · PDN','Define the die and core, create placement rows, place ports, and build the power distribution network.','Enable Power grid. Compare the die and core area reports. Where can a standard cell be placed?','Draw the usable space for the chip. Make rows for later cell placement, position the input and output pins, and prepare paths that carry power.','Look for the outer die, inner core, horizontal rows and grey power wires.'],
  placement: ['Cell placement','OpenROAD · global and detailed placement','Place and legalize the mapped cells on rows. The placer uses the density target from the run inputs.','Click a cell to see its instance, master and coordinates. Compare post-placement slack with synthesis.','Choose a legal position for each small logic part on the floorplan rows. Leave room for connections.','Click one grey cell to see its name and location.'],
  cts: ['Clock tree','OpenROAD · TritonCTS','Insert clock buffers and connect the clock sinks, then analyze timing using the physical clock network.','Read the skew report. Which sinks are compared, and how different are their clock arrival times?','The clock tells registers when to update. This step builds branches that carry the clock to the registers and inserts helper cells along the way.','Find added clock cells and compare the clock arrival times in the skew report.'],
  routing: ['Signal routing','OpenROAD · global and detailed routing','Assign routing resources and build legal metal paths and vias for the signal nets.','Enable Signal routes. Inspect the detailed-router log for remaining violations and review the wire lengths.','Connect the placed cells with metal wires. When a wire changes metal layer it uses a via, a small vertical connector.','Turn on signal routes and trace one bright line between cells.'],
  extraction: ['Extraction & timing','OpenRCX · OpenSTA','Extract wire resistance and capacitance, then analyze setup and hold timing on the routed design.','Read the max and min path reports. Find a startpoint, endpoint, required time and slack. Negative slack identifies a missed constraint.','Check that signals reach their destination in time and stay steady around each clock tick. Slack is the time left over. Positive slack means the check passes. Negative slack means it misses the target.','Open a path report and find its start, end, and slack value.'],
  verification: ['Physical verification','Magic · KLayout · Netgen','Stream out mask geometry, compare layout and schematic connectivity, and check geometry and antenna rules.','Read the DRC, LVS and antenna summary. Download the GDSII and preserve the reports for this run.','Check the final drawing against chip-making shape rules. Separately compare its electrical connections with your circuit description.','DRC checks shapes. LVS checks whether the connections match. Read both results.']
};
const order = Object.keys(flow);
let job='',snapshot=null,stage='synthesis',follow=true,selectedReport='',layoutKey='',data=null;
let revision=0,reportList=[],zoom=1,pan=[0,0],transform=null,baseline={},baselineVersion=0;
let draft=null,runInputs=null,submitting=false;
const inputs=['rtl','top','clock','period','size','density','uncertainty','ioBudget','strategy'];
async function api(path,options){
  const res=await fetch(path,options),body=await res.json();
  if(!res.ok) throw Error(body.error||'Request failed');
  return body;
}
function post(path,body){return api(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
function runPath(id){return '/runs/'+encodeURIComponent(id)}
function labelRun(id,top){return top+' · '+(id==='counter-demo'?'example':id.slice(0,8))}
function resetView(){zoom=1;pan=[0,0];draw()}
function paintStage(){
  const [name,tool,action,question]=flow[stage];
  $('heading').textContent=name;$('tool').textContent=tool;
  $('instruction').textContent=action;$('plain').textContent=flow[stage][4];$('watch').textContent=flow[stage][5];$('question').textContent=question;
  $('follow').textContent=follow?'Following run':'Follow run';
  for(const item of $('flow').children)item.setAttribute('aria-current',item.dataset.stage===stage);
}
function chooseStage(value,automatic){
  if(stage!==value){pathCells.clear();highlighted=null;data=null;layoutKey='';selectedReport='';reportList=[];$('report').textContent='';$('documents').replaceChildren();$('inspect').textContent='';resetView()}
  stage=value;follow=automatic;revision++;paintStage();
}
for(const key of order){
  const b=document.createElement('button');b.dataset.stage=key;b.append(document.createTextNode(flow[key][0]),document.createElement('small'));
  b.onclick=()=>{chooseStage(key,false);refreshSafe()};$('flow').append(b);
}
function latest(r){
  if(r.state==='complete')return 'verification';
  if(r.waiting)return order[Math.max(0,order.indexOf(r.waiting)-1)];
  return r.started.at(-1)||Object.keys(r.stages).at(-1)||'synthesis';
}
function statusUI(r){
  const last=order.indexOf(latest(r));
  for(const [i,b] of [...$('flow').children].entries()){
    let state='Pending';
    if(r.state==='complete'||i<last||(r.waiting&&i===last))state='Done';
    else if(i===last)state=r.state==='failed'?'Failed':'Running';
    if(r.waiting===b.dataset.stage)state='Ready';
    b.lastChild.textContent=state;
  }
  $('state').textContent=r.waiting?'Paused before '+flow[r.waiting][0]:r.state;
  $('next').textContent=r.waiting?'Run '+flow[r.waiting][0]:'Run next stage';
  for(const id of ['next','finish'])$(id).disabled=!r.waiting||submitting;
  if($('console').textContent!==r.log){$('console').textContent=r.log;$('console').scrollTop=$('console').scrollHeight}
  const links=r.files.map(name=>{const a=document.createElement('a');a.textContent=name;a.href=runPath(job)+'/file/'+encodeURIComponent(name);return a});
  $('files').replaceChildren(...links);
  if(!links.length)$('files').textContent='Artifacts appear as tools produce them.';
}
function draw(){
  const cv=$('view'),rect=cv.getBoundingClientRect(),ratio=devicePixelRatio||1;
  cv.width=Math.round(rect.width*ratio);cv.height=Math.round(rect.height*ratio);
  const ctx=cv.getContext('2d');ctx.scale(ratio,ratio);ctx.fillStyle='#ddd';
  if(!data){transform=null;ctx.font='14px monospace';ctx.fillText(stage==='synthesis'?'Logical design · inspect the mapped netlist':'Awaiting this physical checkpoint',16,35);return}
  const [x0,y0,x1,y1]=data.die,k=zoom*Math.min((rect.width-36)/(x1-x0),(rect.height-36)/(y1-y0));
  const x=rect.width/2+pan[0]-k*(x0+x1)/2,y=rect.height/2+pan[1]+k*(y0+y1)/2;
  transform={x,y,k};ctx.translate(x,y);ctx.scale(k,-k);ctx.lineWidth=1/k;
  ctx.strokeStyle='#bbb';ctx.strokeRect(x0,y0,x1-x0,y1-y0);
  function line(x,y,xx,yy){ctx.moveTo(x,y);ctx.lineTo(xx,yy)}
  ctx.strokeStyle='#444';ctx.beginPath();for(const [a,b,c] of data.rows)line(a,b,c,b);ctx.stroke();
  if($('cells').checked)for(const [a,b,w,h,physical] of data.boxes){
    if(physical&&!$('filler').checked)continue;
    ctx.fillStyle=physical?'#484848':'#aaa';ctx.fillRect(a,b,w,h);ctx.strokeStyle='#222';ctx.strokeRect(a,b,w,h)
  }
  if($('power').checked)for(const [a,b,c,d,width] of data.power){ctx.lineWidth=Math.max(.8/k,width);ctx.strokeStyle='#858585';ctx.beginPath();line(a,b,c,d);ctx.stroke()}
  if(pathCells.size){ctx.strokeStyle='white';ctx.lineWidth=3/k;for(const box of data.boxes)if(pathCells.has(box[5]))ctx.strokeRect(...box.slice(0,4))}
  if(highlighted){const box=data.boxes.find(b=>b[5]===highlighted);if(box){ctx.strokeStyle='white';ctx.lineWidth=3/k;ctx.strokeRect(...box.slice(0,4))}}
  if($('signals').checked){ctx.lineWidth=1/k;ctx.strokeStyle='#fff';ctx.beginPath();for(const [a,b,c,d] of data.wires)line(a,b,c,d);ctx.stroke()}
}
let highlighted=null;
const pathCells=new Set();
$('lookup').onsubmit=e=>{
  e.preventDefault();
  const name=$('instance').value.trim(),box=data?.boxes.find(box=>box[5]===name);
  if(!box){$('inspect').textContent='Instance not present in this DEF checkpoint.';return}
  $('cells').checked=true;if(box[4])$('filler').checked=true;
  pathCells.clear();highlighted=name;zoom=5;pan=[0,0];draw();
  const rect=$('view').getBoundingClientRect();
  pan=[rect.width/2-transform.x-(box[0]+box[2]/2)*transform.k,
       rect.height/2-transform.y+(box[1]+box[3]/2)*transform.k];
  draw();$('inspect').textContent=name+' · '+box[6]+' · '+(box[2]/data.units).toFixed(2)+' × '+(box[3]/data.units).toFixed(2)+' µm';
};
let drag;
$('view').onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,start:[...pan]};$('view').setPointerCapture(e.pointerId)};
$('view').onpointermove=e=>{if(!drag)return;pan=[drag.start[0]+e.clientX-drag.x,drag.start[1]+e.clientY-drag.y];draw()};
$('view').onpointerup=e=>{
  if(drag&&transform&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4){
    const rect=$('view').getBoundingClientRect(),x=(e.clientX-rect.left-transform.x)/transform.k,y=(transform.y-e.clientY+rect.top)/transform.k;
    const box=$('cells').checked&&data.boxes.find(([a,b,w,h,p])=>(!p||$('filler').checked)&&a<=x&&x<=a+w&&b<=y&&y<=b+h);
    $('inspect').textContent=box?box[5]+' · '+box[6]+' · origin ('+(box[0]/data.units).toFixed(2)+', '+(box[1]/data.units).toFixed(2)+') µm':'Cursor ('+(x/data.units).toFixed(2)+', '+(y/data.units).toFixed(2)+') µm';
  }drag=null;
};
$('view').onpointercancel=()=>{drag=null};
$('plus').onclick=()=>{zoom=Math.min(24,zoom*1.5);draw()};$('minus').onclick=()=>{zoom=Math.max(.5,zoom/1.5);draw()};$('fit').onclick=resetView;
for(const k of ['cells','filler','power','signals'])$(k).onchange=draw;
new ResizeObserver(draw).observe($('view'));
function showReport(){
  const doc=reportList.find(d=>d.name===$('documents').value);
  $('report').textContent=doc?(doc.limited?'Excerpt · '+doc.name+'\n\n':'')+doc.text:'The tool has not written a report for this stage yet.';
}
$('documents').onchange=()=>{selectedReport=$('documents').value;showReport()};
let latestMetrics={};
function table(metrics){
  latestMetrics=metrics;
  $('metrics').replaceChildren(...Object.keys({...baseline,...metrics}).map(k=>{
    const row=document.createElement('tr');
    for(const v of [k,metrics[k]??'—',baseline[k]??'—']){const td=document.createElement('td');td.textContent=v;row.append(td)}return row;
  }));
}
$('baseline').onchange=async()=>{
  const n=++baselineVersion;
  try{const id=$('baseline').value;const m=id?(await api(runPath(id)+'/review/verification')).metrics:{};
    if(n===baselineVersion){baseline=m;table(latestMetrics)}
  }catch(e){$('notice').textContent=e.message}
};
async function refresh(){
  if(!job)return;
  const id=job,rev=revision,path=runPath(id),r=await api(path);
  if(rev!==revision)return;
  snapshot=r;statusUI(r);
  if(follow&&stage!==latest(r))chooseStage(latest(r),true);
  const token=revision,s=stage,physical=['extraction','verification'].includes(s)?'routing':s;
  const nextKey=r.stages[physical]?id+physical+r.stages[physical]:'';
  const [review,layout]=await Promise.all([api(path+'/review/'+s),nextKey&&nextKey!==layoutKey?api(path+'/layout/'+physical):null]);
  if(token!==revision)return;
  if(layout){data=layout;layoutKey=nextKey;draw();$('inspect').textContent='Drag to pan · Click a cell to inspect its master and origin.'}
  $('viewTitle').textContent=r.top+' · '+(nextKey?physical+' DEF':s==='synthesis'?'logic synthesis':'layout pending');
  reportList=review.documents;
  const names=reportList.map(d=>d.name);
  if(JSON.stringify(names)!==JSON.stringify([...$('documents').options].map(o=>o.value))){
    $('documents').replaceChildren(...names.map(name=>new Option(name,name)));
    if(names.includes(selectedReport))$('documents').value=selectedReport;
  }
  showReport();table(review.metrics);
}
async function refreshSafe(){try{await refresh()}catch(e){$('notice').textContent=e.message}}
async function select(id){
  job=id;pathCells.clear();highlighted=null;snapshot=null;runInputs=null;data=null;layoutKey='';selectedReport='';$('inspect').textContent='';$('notice').textContent='';$('files').replaceChildren();$('console').textContent='';$('report').textContent='';$('next').disabled=$('finish').disabled=true;
  chooseStage('synthesis',true);resetView();
  if(!id){$('heading').textContent='Create your first run';return}
  const spec=await api(runPath(id)+'/source/inputs');if(job!==id)return;
  runInputs=spec;$('designName').textContent=spec.top;$('inputs').textContent=spec.clock+' · '+spec.period+' ns · '+spec.size+' µm die · SKY130 HD';
  await refreshSafe();
}
$('jobs').onchange=()=>select($('jobs').value).catch(e=>$('notice').textContent=e.message);
$('follow').onclick=()=>{chooseStage(snapshot?latest(snapshot):stage,true);refreshSafe()};
async function advance(remaining){
  if(!snapshot?.waiting)return;
  submitting=true;statusUI(snapshot);
  try{await post(runPath(job)+'/continue',{stage:snapshot.waiting,remaining});follow=true;await refreshSafe()}catch(e){$('notice').textContent=e.message}finally{submitting=false}
}
$('next').onclick=()=>advance(false);$('finish').onclick=()=>advance(true);
const defaults={top:'counter4',clock:'clk',period:10,size:100,density:45,ioBudget:20,uncertainty:.25,strategy:'AREA 0'};
async function editor(readOnly){
  const spec=readOnly?runInputs:draft||runInputs||{...defaults,rtl:await (await fetch('/counter.v')).text()};
  if(!spec)return;
  $('dialogTitle').textContent=readOnly?'Run inputs · '+spec.top:'New implementation run';
  for(const id of inputs){$(id).value=spec[id];$(id).readOnly=readOnly;if(id==='strategy')$(id).disabled=readOnly}
  for(const id of ['upload','modeLabel','launch'])$(id).hidden=readOnly;
  $('error').textContent='';$('editor').showModal()
}
$('new').onclick=()=>editor(false);$('source').onclick=()=>editor(true);
function formData(){return Object.fromEntries(inputs.map(key=>[key,$(key).value]))}
$('editor').onclose=()=>{if(!$('rtl').readOnly&&$('editor').returnValue!=='submitted')draft=formData();$('editor').returnValue=''};
$('close').onclick=()=>$('editor').close();
$('file').onchange=async e=>{const file=e.target.files[0];if(file)$('rtl').value=await file.text()};
$('design').onsubmit=async e=>{
  e.preventDefault();if($('rtl').readOnly)return;$('launch').disabled=true;
  try{const spec=formData(),r=await post('/runs',{...spec,mode:$('mode').value});
    draft=null;$('editor').close('submitted');addRun(r.id,spec.top,true);$('jobs').value=r.id;await select(r.id);
  }catch(err){$('error').textContent=err.message}finally{$('launch').disabled=false}
};
function addRun(id,top,first=false){
  for(const target of ['jobs','baseline']){
    const option=new Option(labelRun(id,top),id);
    if(first&&target==='jobs')$(target).prepend(option);else $(target).add(option);
  }
}
async function start(){
  paintStage();const ids=await api('/runs');
  for(const id of ids){const spec=await api(runPath(id)+'/source/inputs');addRun(id,spec.top)}
  await select(ids[0]||'');
  for(;;){await new Promise(resolve=>setTimeout(resolve,1500));if(snapshot?.state==='complete'||snapshot?.state==='failed')continue;await refreshSafe()}
}
let timingRows=[],filteredPaths=[];
function displayPath(){
  const path=filteredPaths[$('pathSelect').selectedIndex];
  $('pathText').textContent=path?.text||'';
  $('probe').disabled=!path?.instances.length||!snapshot?.stages.routing;
}
function filterPaths(){
  filteredPaths=timingRows.filter(row=>['rc','corner','check'].every(k=>!$(k).value||row[k]===$(k).value)&&(!$('violations').checked||row.verdict==='VIOLATED'));
  $('pathSelect').replaceChildren(...filteredPaths.map((p,i)=>new Option(p.slack.toFixed(2)+' ns · '+p.check+' · RC '+p.rc+' / '+p.corner+' · '+p.start+' → '+p.end,i)));
  if(filteredPaths.length)$('pathSelect').selectedIndex=0;
  $('staSummary').textContent=filteredPaths.length?filteredPaths.length+' reported paths · worst displayed slack '+filteredPaths[0].slack.toFixed(2)+' ns':timingRows.length?'No reported paths match these filters.':'No extracted timing paths are available yet.';
  displayPath();
}
for(const k of ['rc','corner','check','violations'])$(k).onchange=filterPaths;
$('pathSelect').onchange=displayPath;
$('analyze').onclick=async()=>{
  if(!job)return;
  const id=job;$('staTitle').textContent='Post-route timing · '+(runInputs?.top||id);
  timingRows=[];filterPaths();$('staSummary').textContent='Reading extracted OpenSTA reports…';$('sta').showModal();
  try{const rows=await api(runPath(id)+'/timing/paths');if(job===id){timingRows=rows;filterPaths()}}catch(e){$('staSummary').textContent=e.message}
};
$('closeSta').onclick=()=>$('sta').close();
$('probe').onclick=async()=>{
  const path=filteredPaths[$('pathSelect').selectedIndex],id=job;
  if(!path)return;
  $('sta').close();chooseStage('extraction',false);await refreshSafe();if(job!==id||!data)return;
  pathCells.clear();for(const name of path.instances)pathCells.add(name);
  const boxes=data.boxes.filter(b=>pathCells.has(b[5]));if(!boxes.length){$('inspect').textContent='No placed instance names matched this path.';return}
  $('cells').checked=true;highlighted=null;
  const left=Math.min(...boxes.map(b=>b[0])),right=Math.max(...boxes.map(b=>b[0]+b[2]));
  const bottom=Math.min(...boxes.map(b=>b[1])),top=Math.max(...boxes.map(b=>b[1]+b[3]));
  zoom=Math.min(14,.75*Math.min((data.die[2]-data.die[0])/(right-left),(data.die[3]-data.die[1])/(top-bottom)));pan=[0,0];draw();
  const rect=$('view').getBoundingClientRect();pan=[rect.width/2-transform.x-(right+left)/2*transform.k,rect.height/2-transform.y+(top+bottom)/2*transform.k];draw();
  $('inspect').textContent=path.check+' · '+path.slack+' ns · '+boxes.length+' path cells outlined · '+path.start+' → '+path.end;
};
$('iterate').onclick=()=>{$('sta').close();$('baseline').value=job;$('baseline').dispatchEvent(new Event('change'));draft={...runInputs};editor(false)};
start().catch(e=>$('notice').textContent=e.message);
