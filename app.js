const KEY = 'clinicaAdminDataV1';
const defaults = {
  settings: { name: 'Clínica Central', phone: '+504 0000-0000', email: 'info@clinica.com', address: 'Honduras', currency: 'L', color: '#0f766e', logo: '' },
  patients: [
    { id: id(), name: 'Ana Martínez', phone: '9999-0001', email: 'ana@email.com', ref: '' },
    { id: id(), name: 'Carlos López', phone: '9999-0002', email: 'carlos@email.com', ref: '' },
    { id: id(), name: 'María Hernández', phone: '9999-0003', email: '', ref: '' }
  ],
  services: [
    { id: id(), name: 'Consulta general', price: 700, duration: 30, description: 'Atención administrativa de consulta programada.' },
    { id: id(), name: 'Control', price: 500, duration: 20, description: 'Cita de seguimiento administrativo.' },
    { id: id(), name: 'Evaluación inicial', price: 900, duration: 45, description: 'Primera cita y apertura de registro administrativo.' }
  ],
  appointments: [], payments: []
};
function id(){ return Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4); }
function todayISO(){ return new Date().toISOString().slice(0,10); }
function fmtDate(iso){ if(!iso) return '-'; return new Date(iso+'T12:00:00').toLocaleDateString('es-HN',{day:'2-digit',month:'short',year:'numeric'}); }
function fmtMoney(n){ return `${data.settings.currency} ${Number(n||0).toLocaleString('es-HN',{minimumFractionDigits:2,maximumFractionDigits:2})}`; }
let data = load();
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || structuredClone(defaults); } catch { return structuredClone(defaults); } }
function save(){ localStorage.setItem(KEY, JSON.stringify(data)); renderAll(); }

function seedAppointmentsIfEmpty(){
  if(data.appointments.length) return;
  const d = new Date();
  const mk=(add, time, p, s, status)=>{const x=new Date(d);x.setDate(x.getDate()+add);return {id:id(),date:x.toISOString().slice(0,10),time,patientId:data.patients[p]?.id,serviceId:data.services[s]?.id,status,note:''}};
  data.appointments=[mk(0,'09:00',0,0,'Confirmada'),mk(0,'11:30',1,1,'Pendiente'),mk(1,'10:00',2,2,'Confirmada')];
  localStorage.setItem(KEY,JSON.stringify(data));
}
seedAppointmentsIfEmpty();

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const viewTitles = {dashboard:'Panel principal',appointments:'Citas',patients:'Pacientes',services:'Servicios',payments:'Cobros',settings:'Configuración'};
function setView(view){
  $$('.view').forEach(v=>v.classList.remove('active'));
  $(`#${view}View`).classList.add('active');
  $$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  $('#pageTitle').textContent=viewTitles[view];
  $('#sidebar').classList.remove('open');
}
$$('.nav-btn').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$$('[data-view-jump]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.viewJump)));
$('#menuToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));

function openModal(idn){
  populateSelects();
  if(idn==='appointmentModal' && !$('#appointmentId').value){ $('#appointmentDate').value=todayISO(); $('#appointmentStatus').value='Pendiente'; }
  if(idn==='paymentModal' && !$('#paymentId').value){ $('#paymentDate').value=todayISO(); }
  $(`#${idn}`).classList.add('open');
}
function closeModals(){ $$('.modal').forEach(m=>m.classList.remove('open')); resetForms(); }
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>openModal(b.dataset.open)));
$$('.close-modal').forEach(b=>b.addEventListener('click',closeModals));
$$('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModals()}));

function resetForms(){
  ['appointmentForm','patientForm','serviceForm','paymentForm'].forEach(x=>$('#'+x).reset());
  $('#appointmentId').value=''; $('#patientId').value=''; $('#serviceId').value=''; $('#paymentId').value='';
}
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),2200); }
function populateSelects(){
  const patientOpts = data.patients.map(p=>`<option value="${p.id}">${esc(p.name)} — ${esc(p.phone)}</option>`).join('');
  $('#appointmentPatient').innerHTML=patientOpts || '<option value="">Primero registra un paciente</option>';
  $('#paymentPatient').innerHTML=patientOpts || '<option value="">Primero registra un paciente</option>';
  const serviceOpts=data.services.map(s=>`<option value="${s.id}" data-price="${s.price}">${esc(s.name)} — ${fmtMoney(s.price)}</option>`).join('');
  $('#appointmentService').innerHTML=serviceOpts || '<option value="">Primero agrega un servicio</option>';
  $('#paymentService').innerHTML=serviceOpts || '<option value="">Primero agrega un servicio</option>';
  syncPaymentAmount();
}
function esc(x=''){ return String(x).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function patient(idn){ return data.patients.find(x=>x.id===idn); }
function service(idn){ return data.services.find(x=>x.id===idn); }

$('#appointmentForm').addEventListener('submit',e=>{
  e.preventDefault();
  const obj={id:$('#appointmentId').value||id(),patientId:$('#appointmentPatient').value,date:$('#appointmentDate').value,time:$('#appointmentTime').value,serviceId:$('#appointmentService').value,status:$('#appointmentStatus').value,note:$('#appointmentNote').value.trim()};
  const i=data.appointments.findIndex(x=>x.id===obj.id); i>=0?data.appointments[i]=obj:data.appointments.push(obj); save(); closeModals(); toast('Cita guardada');
});
$('#patientForm').addEventListener('submit',e=>{
  e.preventDefault();
  const obj={id:$('#patientId').value||id(),name:$('#patientName').value.trim(),phone:$('#patientPhone').value.trim(),email:$('#patientEmail').value.trim(),ref:$('#patientRef').value.trim()};
  const i=data.patients.findIndex(x=>x.id===obj.id); i>=0?data.patients[i]=obj:data.patients.push(obj); save(); closeModals(); toast('Paciente guardado');
});
$('#serviceForm').addEventListener('submit',e=>{
  e.preventDefault();
  const obj={id:$('#serviceId').value||id(),name:$('#serviceName').value.trim(),price:Number($('#servicePrice').value),duration:Number($('#serviceDuration').value||30),description:$('#serviceDescription').value.trim()};
  const i=data.services.findIndex(x=>x.id===obj.id); i>=0?data.services[i]=obj:data.services.push(obj); save(); closeModals(); toast('Servicio guardado');
});
$('#paymentForm').addEventListener('submit',e=>{
  e.preventDefault();
  const obj={id:$('#paymentId').value||id(),patientId:$('#paymentPatient').value,serviceId:$('#paymentService').value,amount:Number($('#paymentAmount').value),method:$('#paymentMethod').value,date:$('#paymentDate').value,reference:$('#paymentReference').value.trim()};
  const i=data.payments.findIndex(x=>x.id===obj.id); i>=0?data.payments[i]=obj:data.payments.push(obj); save(); closeModals(); toast('Cobro registrado');
});
$('#paymentService').addEventListener('change',syncPaymentAmount);
function syncPaymentAmount(){ const opt=$('#paymentService').selectedOptions[0]; if(opt?.dataset.price) $('#paymentAmount').value=opt.dataset.price; }

function renderAll(){
  applySettings(); renderDashboard(); renderAppointments(); renderPatients(); renderServices(); renderPayments(); populateSelects(); fillSettings();
}
function applySettings(){
  document.documentElement.style.setProperty('--primary',data.settings.color||'#0f766e');
  document.documentElement.style.setProperty('--primary-dark',data.settings.color||'#115e59');
  $('#brandName').textContent=data.settings.name||'Clínica';
  $('#brandLogo').innerHTML=data.settings.logo?`<img src="${data.settings.logo}" alt="Logo">`:esc((data.settings.name||'C').trim()[0]?.toUpperCase()||'C');
  document.title=`${data.settings.name} — Administración`;
}
function renderDashboard(){
  const today=todayISO(), month=today.slice(0,7);
  const todayAppts=data.appointments.filter(a=>a.date===today);
  const monthPays=data.payments.filter(p=>p.date.startsWith(month));
  const revenue=monthPays.reduce((s,p)=>s+Number(p.amount||0),0);
  const monthAppts=data.appointments.filter(a=>a.date.startsWith(month));
  $('#statAppointments').textContent=todayAppts.length;
  $('#statAppointmentsSub').textContent=`${todayAppts.filter(a=>['Pendiente','Confirmada'].includes(a.status)).length} pendientes`;
  $('#statPatients').textContent=data.patients.length; $('#statRevenue').textContent=fmtMoney(revenue); $('#statServices').textContent=data.services.length;
  $('#summaryCompleted').textContent=monthAppts.filter(a=>a.status==='Completada').length;
  $('#summaryPending').textContent=monthAppts.filter(a=>['Pendiente','Confirmada'].includes(a.status)).length;
  $('#summaryRevenue').textContent=fmtMoney(revenue); $('#summaryAverage').textContent=fmtMoney(monthPays.length?revenue/monthPays.length:0);
  const upcoming=data.appointments.filter(a=>`${a.date}T${a.time}`>=`${today}T00:00`).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5);
  $('#upcomingAppointments').innerHTML=upcoming.length?upcoming.map(a=>{
    const p=patient(a.patientId), s=service(a.serviceId), d=new Date(a.date+'T12:00:00');
    return `<div class="appointment-item"><div class="appt-left"><div class="date-badge"><strong>${d.getDate()}</strong><span>${d.toLocaleDateString('es-HN',{month:'short'})}</span></div><div><h4>${esc(p?.name||'Paciente eliminado')}</h4><p>${esc(s?.name||'Servicio')} · ${esc(a.time)}</p></div></div><span class="status-pill status-${a.status}">${a.status}</span></div>`;
  }).join(''):'<div class="empty-state">No hay próximas citas.</div>';
}
function renderAppointments(){
  const q=($('#appointmentSearch').value||'').toLowerCase(), st=$('#appointmentStatusFilter').value;
  const rows=[...data.appointments].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).filter(a=>{
    const p=patient(a.patientId), s=service(a.serviceId); const hay=`${p?.name||''} ${p?.phone||''} ${s?.name||''}`.toLowerCase().includes(q); return hay&&(st==='all'||a.status===st);
  });
  $('#appointmentsTable').innerHTML=rows.length?rows.map(a=>{const p=patient(a.patientId),s=service(a.serviceId);return `<tr><td>${fmtDate(a.date)}</td><td>${esc(a.time)}</td><td><span class="row-title">${esc(p?.name||'Paciente eliminado')}</span><span class="row-sub">${esc(p?.phone||'')}</span></td><td>${esc(s?.name||'Servicio eliminado')}</td><td><span class="status-pill status-${a.status}">${a.status}</span></td><td><div class="actions"><button class="mini-btn" onclick="editAppointment('${a.id}')">Editar</button><button class="mini-btn danger" onclick="deleteAppointment('${a.id}')">Eliminar</button></div></td></tr>`}).join(''):'<tr><td colspan="6" class="empty-state">No hay citas para mostrar.</td></tr>';
}
function renderPatients(){
  const q=($('#patientSearch').value||'').toLowerCase();
  const rows=data.patients.filter(p=>`${p.name} ${p.phone} ${p.email}`.toLowerCase().includes(q));
  $('#patientsTable').innerHTML=rows.length?rows.map(p=>{const last=[...data.appointments].filter(a=>a.patientId===p.id).sort((a,b)=>b.date.localeCompare(a.date))[0];return `<tr><td><span class="row-title">${esc(p.name)}</span><span class="row-sub">${esc(p.ref||'')}</span></td><td>${esc(p.phone)}</td><td>${esc(p.email||'-')}</td><td>${last?fmtDate(last.date):'Sin citas'}</td><td><div class="actions"><button class="mini-btn" onclick="editPatient('${p.id}')">Editar</button><button class="mini-btn danger" onclick="deletePatient('${p.id}')">Eliminar</button></div></td></tr>`}).join(''):'<tr><td colspan="5" class="empty-state">No hay pacientes para mostrar.</td></tr>';
}
function renderServices(){
  $('#servicesGrid').innerHTML=data.services.length?data.services.map(s=>`<article class="service-card"><div class="service-icon">✚</div><h3>${esc(s.name)}</h3><p>${esc(s.description||'Sin descripción')}</p><div class="service-meta"><div><div class="service-price">${fmtMoney(s.price)}</div><div class="service-duration">${s.duration} minutos</div></div><div class="actions"><button class="mini-btn" onclick="editService('${s.id}')">Editar</button><button class="mini-btn danger" onclick="deleteService('${s.id}')">Eliminar</button></div></div></article>`).join(''):'<div class="empty-state">No hay servicios registrados.</div>';
}
function renderPayments(){
  const today=todayISO(),month=today.slice(0,7),sum=x=>x.reduce((s,p)=>s+Number(p.amount||0),0);
  $('#paymentsToday').textContent=fmtMoney(sum(data.payments.filter(p=>p.date===today)));
  $('#paymentsMonth').textContent=fmtMoney(sum(data.payments.filter(p=>p.date.startsWith(month))));
  $('#paymentsCount').textContent=data.payments.length;
  const rows=[...data.payments].sort((a,b)=>b.date.localeCompare(a.date));
  $('#paymentsTable').innerHTML=rows.length?rows.map(p=>`<tr><td>${fmtDate(p.date)}</td><td>${esc(patient(p.patientId)?.name||'Paciente eliminado')}</td><td>${esc(service(p.serviceId)?.name||'Concepto')}</td><td>${esc(p.method)}</td><td><strong>${fmtMoney(p.amount)}</strong></td><td><div class="actions"><button class="mini-btn" onclick="printReceipt('${p.id}')">Recibo</button><button class="mini-btn danger" onclick="deletePayment('${p.id}')">Eliminar</button></div></td></tr>`).join(''):'<tr><td colspan="6" class="empty-state">No hay cobros registrados.</td></tr>';
}
function fillSettings(){
  $('#clinicName').value=data.settings.name||''; $('#clinicPhone').value=data.settings.phone||''; $('#clinicEmail').value=data.settings.email||''; $('#clinicAddress').value=data.settings.address||''; $('#clinicCurrency').value=data.settings.currency||'L'; $('#clinicColor').value=data.settings.color||'#0f766e';
}

window.editAppointment=idn=>{const a=data.appointments.find(x=>x.id===idn); if(!a)return; populateSelects(); $('#appointmentId').value=a.id; $('#appointmentPatient').value=a.patientId; $('#appointmentDate').value=a.date; $('#appointmentTime').value=a.time; $('#appointmentService').value=a.serviceId; $('#appointmentStatus').value=a.status; $('#appointmentNote').value=a.note||''; openModal('appointmentModal');}
window.deleteAppointment=idn=>{if(confirm('¿Eliminar esta cita?')){data.appointments=data.appointments.filter(x=>x.id!==idn);save();toast('Cita eliminada')}}
window.editPatient=idn=>{const p=data.patients.find(x=>x.id===idn);if(!p)return;$('#patientId').value=p.id;$('#patientName').value=p.name;$('#patientPhone').value=p.phone;$('#patientEmail').value=p.email||'';$('#patientRef').value=p.ref||'';openModal('patientModal')}
window.deletePatient=idn=>{if(confirm('¿Eliminar este paciente? Las citas y cobros quedarán sin nombre asociado.')){data.patients=data.patients.filter(x=>x.id!==idn);save();toast('Paciente eliminado')}}
window.editService=idn=>{const s=data.services.find(x=>x.id===idn);if(!s)return;$('#serviceId').value=s.id;$('#serviceName').value=s.name;$('#servicePrice').value=s.price;$('#serviceDuration').value=s.duration;$('#serviceDescription').value=s.description||'';openModal('serviceModal')}
window.deleteService=idn=>{if(confirm('¿Eliminar este servicio?')){data.services=data.services.filter(x=>x.id!==idn);save();toast('Servicio eliminado')}}
window.deletePayment=idn=>{if(confirm('¿Eliminar este cobro?')){data.payments=data.payments.filter(x=>x.id!==idn);save();toast('Cobro eliminado')}}
window.printReceipt=idn=>{
  const pmt=data.payments.find(x=>x.id===idn); if(!pmt)return; const p=patient(pmt.patientId),s=service(pmt.serviceId);
  const w=window.open('','_blank','width=520,height=700'); w.document.write(`<html><head><title>Recibo</title><style>body{font-family:Arial;padding:30px;color:#222}.box{border:1px solid #ddd;padding:24px;border-radius:12px}h2{margin-top:0}.line{display:flex;justify-content:space-between;border-bottom:1px dashed #ddd;padding:10px 0}.total{font-size:22px;font-weight:bold}.muted{color:#666;font-size:12px}</style></head><body><div class="box"><h2>${esc(data.settings.name)}</h2><p class="muted">${esc(data.settings.address||'')}<br>${esc(data.settings.phone||'')}</p><h3>Recibo de pago</h3><div class="line"><span>Fecha</span><b>${fmtDate(pmt.date)}</b></div><div class="line"><span>Paciente</span><b>${esc(p?.name||'')}</b></div><div class="line"><span>Concepto</span><b>${esc(s?.name||'')}</b></div><div class="line"><span>Método</span><b>${esc(pmt.method)}</b></div><div class="line total"><span>Total</span><b>${fmtMoney(pmt.amount)}</b></div><p class="muted">Referencia: ${esc(pmt.reference||'N/A')}</p></div><script>window.print()<\/script></body></html>`); w.document.close();
}

$('#appointmentSearch').addEventListener('input',renderAppointments); $('#appointmentStatusFilter').addEventListener('change',renderAppointments); $('#patientSearch').addEventListener('input',renderPatients);
$('#settingsForm').addEventListener('submit',e=>{e.preventDefault();data.settings.name=$('#clinicName').value.trim();data.settings.phone=$('#clinicPhone').value.trim();data.settings.email=$('#clinicEmail').value.trim();data.settings.address=$('#clinicAddress').value.trim();data.settings.currency=$('#clinicCurrency').value;data.settings.color=$('#clinicColor').value;save();toast('Configuración guardada')});
$('#clinicLogo').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{data.settings.logo=r.result;save();toast('Logo actualizado')};r.readAsDataURL(f)});
function downloadBackup(){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`respaldo-clinica-${todayISO()}.json`;a.click();URL.revokeObjectURL(a.href)}
$('#backupBtn').addEventListener('click',downloadBackup); $('#exportBtn').addEventListener('click',downloadBackup);
$('#importBackup').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{data=JSON.parse(r.result);save();toast('Respaldo importado')}catch{alert('El archivo no es un respaldo válido')}};r.readAsText(f)});
$('#resetBtn').addEventListener('click',()=>{if(confirm('¿Borrar todos los datos guardados en este navegador?')){localStorage.removeItem(KEY);data=structuredClone(defaults);save();toast('Datos reiniciados')}});

$('#todayLabel').textContent=new Date().toLocaleDateString('es-HN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
renderAll();
if('serviceWorker' in navigator){navigator.serviceWorker.register('service-worker.js').catch(()=>{});}
