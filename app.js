// Demo data. Replace this array with data returned by your HRMS API.
let menus = [
 {id:99,level:"Main Menu",main:"Certificates Hub",sub:"",page:"",service:"Certificates Hub",url:"",icon:"",sort:1,process:"",description:"Certificate related services",active:true},
 {id:101,level:"Sub Menu",main:"Certificates Hub",sub:"NOC Certificate",page:"",service:"Certificates Hub",url:"",icon:"",sort:1,process:"",description:"NOC Certificate menu",active:true},
 {id:100,level:"Page",main:"Certificates Hub",sub:"NOC Certificate",page:"NOC Request",service:"Certificates Hub",url:"/NOCCertificate/NOCCertificateRequest/Index",icon:"file-text",sort:1,process:"",description:"NOC request page",active:true},
 {id:102,level:"Page",main:"Certificates Hub",sub:"NOC Certificate",page:"NOC Order Request",service:"Certificates Hub",url:"/NOCCertificate/BoardOrder/Index",icon:"file-check",sort:2,process:"84",description:"NOC order page",active:false},
 {id:24,level:"Main Menu",main:"T&A",sub:"",page:"",service:"Attendance",url:"",icon:"calendar",sort:2,process:"",description:"Time and attendance",active:true},
 {id:120,level:"Sub Menu",main:"T&A",sub:"Attendance",page:"",service:"Attendance",url:"",icon:"calendar-days",sort:1,process:"",description:"Attendance options",active:true},
 {id:29,level:"Page",main:"T&A",sub:"Attendance",page:"My Attendance",service:"Attendance",url:"/Attendance/MyAttendance/Index",icon:"calendar-check",sort:1,process:"",description:"Employee attendance",active:true}
];
let editingId = null;
const $ = id => document.getElementById(id);
const listing = $("listingPage"), formPage = $("formPage");
function renderRows(){
 const level=$("levelFilter").value,status=$("statusFilter").value,term=$("searchInput").value.trim().toLowerCase();
 const filtered=menus.filter(m=>(!level||m.level===level)&&(!status||(m.active?"Active":"Inactive")===status)&&(!term||[m.main,m.sub,m.page].join(" ").toLowerCase().includes(term)));
 $("menuRows").innerHTML=filtered.map(m=>`<tr>
  <td><span class="level-tag">${m.level}</span></td><td>${m.main||"—"}</td><td>${m.sub||"—"}</td><td>${m.page||"—"}</td>
  <td><span class="status ${m.active?"active":"inactive"}">${m.active?"Active":"Inactive"}</span></td>
  <td><button class="edit-btn" onclick="editMenu(${m.id})">✎ Edit</button></td></tr>`).join("");
 $("emptyState").classList.toggle("hidden",filtered.length!==0);
 $("recordCount").textContent=`Showing ${filtered.length?1:0}–${filtered.length} of ${filtered.length}`;
}
function showListing(){listing.classList.remove("hidden");formPage.classList.add("hidden");renderRows()}
function showForm(edit=false){listing.classList.add("hidden");formPage.classList.remove("hidden");$("formTitle").textContent=edit?"Edit Menu":"Create Menu";$("breadcrumbCurrent").textContent=edit?"Edit Menu":"Create Menu"}
function resetForm(){
 ["menuLevel","parentMenu","subMenu","menuName","service","menuUrl","menuIcon","sortOrder","processId","description"].forEach(id=>$(id).value="");
 $("activeToggle").checked=true;updateStatusText();updateLevelFields();
}
function populateParentOptions(selected=""){
 const roots=[...new Set(menus.filter(m=>m.level==="Main Menu").map(m=>m.main))];
 $("parentMenu").innerHTML='<option value="">Select Main Menu</option>'+roots.map(v=>`<option ${v===selected?"selected":""}>${v}</option>`).join("");
}
function populateSubOptions(parent,selected=""){
 const subs=[...new Set(menus.filter(m=>m.level==="Sub Menu"&&m.main===parent).map(m=>m.sub))];
 $("subMenu").innerHTML='<option value="">Select Sub Menu</option>'+subs.map(v=>`<option ${v===selected?"selected":""}>${v}</option>`).join("");
}
function updateLevelFields(){
 const level=$("menuLevel").value;
 $("parentField").classList.toggle("hidden",level==="Main Menu"||!level);
 $("submenuField").classList.toggle("hidden",level!=="Page");
 if(level==="Sub Menu"||level==="Page")populateParentOptions($("parentMenu").value);
 if(level==="Page")populateSubOptions($("parentMenu").value,$("subMenu").value);
}
function editMenu(id){
 const m=menus.find(x=>x.id===id);if(!m)return;editingId=id;showForm(true);
 $("menuLevel").value=m.level;updateLevelFields();$("parentMenu").value=m.main;populateSubOptions(m.main,m.sub);$("subMenu").value=m.sub;
 $("menuName").value=m.level==="Main Menu"?m.main:m.level==="Sub Menu"?m.sub:m.page;
 $("service").value=m.service;$("menuUrl").value=m.url;$("menuIcon").value=m.icon;$("sortOrder").value=m.sort;$("processId").value=m.process;$("description").value=m.description;$("activeToggle").checked=m.active;updateStatusText();updateLevelFields();
}
function updateStatusText(){const on=$("activeToggle").checked;$("statusText").textContent=on?"Active":"Inactive";$("statusText").className="status-text "+(on?"active-text":"inactive-text")}
function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
$("openCreate").addEventListener("click",()=>{editingId=null;resetForm();showForm(false)});
$("backToList").addEventListener("click",showListing);$("cancelForm").addEventListener("click",showListing);
$("menuLevel").addEventListener("change",()=>{ $("parentMenu").value="";$("subMenu").value="";updateLevelFields()});
$("parentMenu").addEventListener("change",()=>populateSubOptions($("parentMenu").value));
$("activeToggle").addEventListener("change",updateStatusText);
$("searchBtn").addEventListener("click",renderRows);$("levelFilter").addEventListener("change",renderRows);$("statusFilter").addEventListener("change",renderRows);
$("searchInput").addEventListener("keydown",e=>{if(e.key==="Enter")renderRows()});
$("resetBtn").addEventListener("click",()=>{$("levelFilter").value="";$("statusFilter").value="";$("searchInput").value="";renderRows()});
$("saveMenu").addEventListener("click",()=>{
 const level=$("menuLevel").value,name=$("menuName").value.trim(),service=$("service").value;
 if(!level||!name||!service){toast("Please fill Menu Level, Menu Name and Service.");return}
 if((level==="Sub Menu"||level==="Page")&&!$("parentMenu").value){toast("Please select Main Menu.");return}
 if(level==="Page"&&!$("subMenu").value){toast("Please select Sub Menu.");return}
 const main=level==="Main Menu"?name:$("parentMenu").value,sub=level==="Sub Menu"?name:level==="Page"?$("subMenu").value:"",page=level==="Page"?name:"";
 const data={id:editingId||Math.max(0,...menus.map(m=>m.id))+1,level,main,sub,page,service,url:$("menuUrl").value,icon:$("menuIcon").value,sort:$("sortOrder").value,process:$("processId").value,description:$("description").value,active:$("activeToggle").checked};
 if(editingId){const index=menus.findIndex(m=>m.id===editingId);menus[index]=data}else menus.push(data);
 // Demo only: replace this local update with your ASP.NET Core API call.
 editingId=null;showListing();toast("Menu saved in demo. Connect the Save action to your API.");
});
renderRows();