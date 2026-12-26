const $ = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
const seedReports = [
 {id:"AQ-1048",location:"Ward 04, Chitradurga",source:"Borewell",date:today,collector:"Field team",ph:7.2,tds:320,turbidity:0.7,hardness:160,notes:"Clear appearance"},
 {id:"AQ-1047",location:"Molakalmuru",source:"Tap water",date:shiftDate(-1),collector:"Water unit",ph:8.7,tds:610,turbidity:1.8,hardness:220,notes:"Follow-up recommended"},
 {id:"AQ-1046",location:"Holalkere",source:"Open well",date:shiftDate(-2),collector:"Field team",ph:6.9,tds:420,turbidity:0.9,hardness:180,notes:"Routine sample"},
 {id:"AQ-1045",location:"Hiriyur",source:"Borewell",date:shiftDate(-3),collector:"Water unit",ph:7.5,tds:760,turbidity:2.2,hardness:250,notes:"Check source and retest"}
];
const seedComplaints = [
 {id:"CMP-201",name:"Demo citizen",phone:"",location:"Ward 04, Chitradurga",issue:"Unusual colour",date:shiftDate(-1),details:"Water appears slightly brown.",status:"Open"},
 {id:"CMP-200",name:"Demo resident",phone:"",location:"Molakalmuru",issue:"Bad smell",date:shiftDate(-4),details:"Reported unusual odour.",status:"Resolved"}
];
let reports = load("aqua_reports",seedReports);
let complaints = load("aqua_complaints",seedComplaints);
function load(key,seed){try{const v=localStorage.getItem(key);return v?JSON.parse(v):seed}catch{return seed}}
function save(){localStorage.setItem("aqua_reports",JSON.stringify(reports));localStorage.setItem("aqua_complaints",JSON.stringify(complaints))}
function shiftDate(n){const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function fmtDate(s){if(!s)return "—";return new Date(s+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
function screen(r){const ph=Number(r.ph),tds=Number(r.tds),tu=Number(r.turbidity);if(ph<6.5||ph>8.5||tds>2000||tu>5)return "Unsafe";if(ph<6.5||ph>8.5||tds>500||tu>1)return "Review";return "Safe"}
function pill(s){return `<span class="status-pill status-${s.toLowerCase()}">${s==="Safe"?"Within range":s==="Review"?"Needs review":s==="Unsafe"?"Outside range":s}</span>`}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showToast(msg){$("toast").textContent=msg;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2600)}
function render(){
 const safe=reports.filter(r=>screen(r)==="Safe").length, review=reports.filter(r=>screen(r)==="Review").length, unsafe=reports.filter(r=>screen(r)==="Unsafe").length;
 $("totalReports").textContent=reports.length;$("safeReports").textContent=safe;$("attentionReports").textContent=review+unsafe;
 $("openComplaints").textContent=complaints.filter(c=>c.status!=="Resolved").length;
 $("statusPercent").textContent=reports.length?Math.round(safe/reports.length*100)+"%":"0%";
 const total=Math.max(1,reports.length), a=safe/total*100,b=review/total*100;
 $("statusDonut").style.background=`conic-gradient(#1aa27b 0 ${a}%,#e5ad4e ${a}% ${a+b}%,#d96a6a ${a+b}% 100%)`;
 $("legendSafe").textContent=safe;$("legendReview").textContent=review;$("legendUnsafe").textContent=unsafe;
 $("complaintTotal").textContent=complaints.length;$("complaintPending").textContent=complaints.filter(c=>c.status!=="Resolved").length;$("complaintResolved").textContent=complaints.filter(c=>c.status==="Resolved").length;
 $("recentTable").innerHTML=[...reports].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(r=>`<tr><td class="id-text">${esc(r.id)}</td><td><strong>${esc(r.location)}</strong></td><td>${esc(r.source)}</td><td>${esc(r.ph)}</td><td>${esc(r.tds)}</td><td>${pill(screen(r))}</td><td>${fmtDate(r.date)}</td></tr>`).join("")||emptyRow(7);
 renderReports();renderComplaints();drawChart();
}
function emptyRow(n){return `<tr><td colspan="${n}" style="text-align:center;color:#98a7ae;padding:28px">No records found.</td></tr>`}
function renderReports(){
 const q=$("reportSearch").value.toLowerCase(),f=$("statusFilter").value;
 const list=reports.filter(r=>(`${r.id} ${r.location} ${r.source}`.toLowerCase().includes(q))&&(f==="all"||screen(r)===f));
 $("reportsTable").innerHTML=list.map(r=>`<tr><td class="id-text">${esc(r.id)}</td><td><strong>${esc(r.location)}</strong></td><td>${esc(r.source)}</td><td>${esc(r.ph)}</td><td>${esc(r.tds)}</td><td>${esc(r.turbidity)}</td><td>${pill(screen(r))}</td><td><button class="action-btn" data-edit="${r.id}">Edit</button><button class="action-btn delete-btn" data-delete="${r.id}">Delete</button><button class="action-btn" data-print="${r.id}">Print</button></td></tr>`).join("")||emptyRow(8);
 $("reportsEmpty").hidden=list.length!==0;
}
function renderComplaints(){
 $("complaintsTable").innerHTML=complaints.map(c=>`<tr><td class="id-text">${esc(c.id)}</td><td><strong>${esc(c.name)}</strong></td><td>${esc(c.location)}</td><td>${esc(c.issue)}</td><td>${fmtDate(c.date)}</td><td>${pill(c.status)}</td><td><button class="action-btn" data-toggle="${c.id}">${c.status==="Resolved"?"Reopen":"Resolve"}</button><button class="action-btn delete-btn" data-cdelete="${c.id}">Delete</button></td></tr>`).join("")||emptyRow(7);
 $("complaintsEmpty").hidden=complaints.length!==0;
}
function drawChart(){
 const canvas=$("trendChart"),ctx=canvas.getContext("2d"),w=canvas.clientWidth,h=210,dpr=window.devicePixelRatio||1;
 canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);
 const data=[...reports].sort((a,b)=>a.date.localeCompare(b.date)).slice(-7),left=35,right=12,top=15,bottom=27;
 const min=5,max=10,plotH=h-top-bottom,plotW=w-left-right;
 ctx.font="10px DM Sans";ctx.textAlign="right";
 [5,6,7,8,9,10].forEach(v=>{const y=top+(max-v)/5*plotH;ctx.strokeStyle="#edf2f4";ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();ctx.fillStyle="#9aa9b0";ctx.fillText(v,left-9,y+3)});
 const yval=v=>top+(max-Number(v))/5*plotH,xval=i=>left+(data.length<2?plotW/2:i/(data.length-1)*plotW);
 if(data.length){ctx.fillStyle="#e5f6f4";ctx.fillRect(left,yval(8.5),plotW,yval(6.5)-yval(8.5));ctx.beginPath();data.forEach((r,i)=>i?ctx.lineTo(xval(i),yval(r.ph)):ctx.moveTo(xval(i),yval(r.ph)));ctx.strokeStyle="#078f98";ctx.lineWidth=2.5;ctx.stroke();data.forEach((r,i)=>{ctx.beginPath();ctx.arc(xval(i),yval(r.ph),4,0,Math.PI*2);ctx.fillStyle="#078f98";ctx.fill();ctx.fillStyle="#82939f";ctx.textAlign="center";ctx.fillText(fmtDate(r.date).split(" ").slice(0,2).join(" "),xval(i),h-7)})}
 else{ctx.fillStyle="#8a9aa3";ctx.textAlign="center";ctx.fillText("Add reports to view the trend",w/2,h/2)}
 $("chartCount").textContent=`${data.length} latest samples`;
}
function openModal(id){$(id).classList.add("show")}
function closeModal(id){$(id).classList.remove("show")}
function openReport(r){
 $("reportForm").reset();$("editReportId").value=r?.id||"";$("reportModalTitle").textContent=r?"Edit water report":"Add water report";
 $("rDate").value=r?.date||today;$("rLocation").value=r?.location||"";$("rSource").value=r?.source||"Borewell";$("rCollector").value=r?.collector||"";$("rPh").value=r?.ph??"";$("rTds").value=r?.tds??"";$("rTurbidity").value=r?.turbidity??"";$("rHardness").value=r?.hardness??"";$("rNotes").value=r?.notes||"";openModal("reportModal");
}
$("reportForm").addEventListener("submit",e=>{
 e.preventDefault();const id=$("editReportId").value||"AQ-"+(1049+reports.length);
 const r={id,location:$("rLocation").value.trim(),source:$("rSource").value,date:$("rDate").value,collector:$("rCollector").value.trim(),ph:Number($("rPh").value),tds:Number($("rTds").value),turbidity:Number($("rTurbidity").value),hardness:$("rHardness").value?Number($("rHardness").value):"",notes:$("rNotes").value.trim()};
 const idx=reports.findIndex(x=>x.id===id);if(idx>=0)reports[idx]=r;else reports.unshift(r);save();render();closeModal("reportModal");showToast("Water report saved successfully.");
});
$("complaintForm").addEventListener("submit",e=>{
 e.preventDefault();complaints.unshift({id:"CMP-"+(201+complaints.length),name:$("cName").value.trim(),phone:$("cPhone").value.trim(),location:$("cLocation").value.trim(),issue:$("cIssue").value,date:$("cDate").value,details:$("cDetails").value.trim(),status:"Open"});save();render();closeModal("complaintModal");$("complaintForm").reset();showToast("Complaint registered successfully.");
});
document.addEventListener("click",e=>{
 const t=e.target;
 if(t.dataset.close)closeModal(t.dataset.close);
 if(t.dataset.edit)openReport(reports.find(r=>r.id===t.dataset.edit));
 if(t.dataset.delete){if(confirm("Delete this report?")){reports=reports.filter(r=>r.id!==t.dataset.delete);save();render();showToast("Report deleted.")}}
 if(t.dataset.print){const r=reports.find(x=>x.id===t.dataset.print);printReport(r)}
 if(t.dataset.toggle){const c=complaints.find(x=>x.id===t.dataset.toggle);c.status=c.status==="Resolved"?"Open":"Resolved";save();render();showToast("Complaint status updated.")}
 if(t.dataset.cdelete){if(confirm("Delete this complaint?")){complaints=complaints.filter(c=>c.id!==t.dataset.cdelete);save();render()}}
 if(t.dataset.goto)navigate(t.dataset.goto);
});
function printReport(r){const win=window.open("","_blank");if(!win){showToast("Allow pop-ups to print the report.");return}win.document.write(`<html><head><title>${r.id}</title><style>body{font:14px Arial;padding:35px;color:#234}h1{color:#087f8c}table{border-collapse:collapse;width:100%}td{padding:12px;border:1px solid #ddd}small{color:#777}</style></head><body><h1>AquaReport</h1><h2>Water Quality Observation Report</h2><p>Report ID: ${esc(r.id)} | Date: ${fmtDate(r.date)}</p><table>${Object.entries({Location:r.location,Source:r.source,"Collected by":r.collector||"—",pH:r.ph,"TDS (mg/L)":r.tds,"Turbidity (NTU)":r.turbidity,"Hardness (mg/L)":r.hardness||"—",Screening:screen(r),Notes:r.notes||"—"}).map(([k,v])=>`<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`).join("")}</table><p><small>Preliminary screening only; not a drinking-water safety certificate. Laboratory testing is required.</small></p><script>window.print()<\/script></body></html>`);win.document.close()}
function exportCsv(){const rows=[["ID","Location","Source","Date","pH","TDS mg/L","Turbidity NTU","Hardness mg/L","Screening","Notes"],...reports.map(r=>[r.id,r.location,r.source,r.date,r.ph,r.tds,r.turbidity,r.hardness,screen(r),r.notes])];const csv=rows.map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="AquaReport_Water_Reports.csv";a.click();URL.revokeObjectURL(url);showToast("CSV export downloaded.")}
function navigate(page){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));$(page+"Page").classList.add("active");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("pageCrumb").textContent=page.charAt(0).toUpperCase()+page.slice(1);$("sidebar").classList.remove("open");}
document.querySelectorAll(".nav-link").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
$("quickAdd").onclick=$("addReportBtn").onclick=()=>openReport();
$("addComplaintBtn").onclick=()=>{$("complaintForm").reset();$("cDate").value=today;openModal("complaintModal")};
$("reportSearch").addEventListener("input",renderReports);$("statusFilter").addEventListener("change",renderReports);$("exportCsv").onclick=exportCsv;
$("mobileMenu").onclick=()=>$("sidebar").classList.toggle("open");
$("todayDate").textContent="📅 "+new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"});
$("languageBtn").onclick=()=>showToast("Kannada interface can be added as a next project enhancement.");
window.addEventListener("resize",drawChart);
render();
