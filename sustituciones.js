/* Registro de sustituciones: comparte el registro de apoyo sin modificar su formato. */
(function () {
  'use strict';
  const API='https://script.google.com/macros/s/AKfycbxrYGXIpAdwn-6LjN8Ka9dp9tiNP9_UgFuMw8ZBeuS5C7-hGyqpvsAOdPj7L5Rxzfc6/exec';
  const storageKey='bf-sustituciones-26-27-v1';
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const enc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const option=(value,label=value)=>'<option value="'+enc(value)+'">'+enc(label)+'</option>';
  const slug=s=>normalize(s);
  function mount(){
    const sec=document.getElementById('apoyo-refuerzo');
    if(!sec||!window.H||document.getElementById('bfSustPanel'))return;
    const supportGrid=sec.querySelector('.support-grid');
    const oldTeacher=sec.querySelector('#supDocente');
    if(!supportGrid||!oldTeacher)return;
    const roster=typeof NOMBRES_RESERVAS_NAVIDAD!=='undefined'?NOMBRES_RESERVAS_NAVIDAD:[];
    const existing=[...oldTeacher.options].map(o=>o.value).filter(Boolean);
    const staff=new Map();
    function add(name,aliases=[]){
      if(!name||name==='Orientación')return;
      const all=[name,...aliases];
      const prior=[...staff.values()].find(x=>x.aliases.some(a=>all.some(b=>slug(a)===slug(b))));
      if(prior){prior.aliases.push(...all);return;}
      staff.set(name,{name,aliases:all});
    }
    roster.forEach(pair=>add(pair[0],pair.slice(1)));
    // Variantes históricas que no deben crear entradas duplicadas.
    const extraAliases={'Vedia Salinas, Carmen Cristín':'Vedia Salinas, Carmen Cristina','Jiménez Torres, María Jose':'Jiménez Torres, María José'};
    existing.forEach(n=>{if(extraAliases[n])add(extraAliases[n],[n]);else add(n)});
    add('Arenas Romancilla');
    H.t.forEach(n=>{if(n==='Orientación')return;add(n)});
    const people=[...staff.values()].sort((a,b)=>a.name.localeCompare(b.name,'es'));
    const rosterOpts='<option value="">Seleccionar docente…</option>'+people.map(p=>option(p.name)).join('')+option('__otro__','Otro docente (escribir nombre)');
    // Completar también el desplegable antiguo sin cambiar valores ya usados.
    const oldNames=people.map(p=>existing.find(n=>p.aliases.some(a=>slug(a)===slug(n)))||p.name);
    const oldValue=oldTeacher.value;
    oldTeacher.innerHTML='<option value="">Seleccionar docente…</option>'+oldNames.sort((a,b)=>a.localeCompare(b,'es')).map(n=>option(n)).join('');
    oldTeacher.value=oldValue;
    const tramos=[...sec.querySelectorAll('input[name="supTramo"]')].map(e=>e.value);
    const areas=[...sec.querySelector('#supArea').options].map(e=>e.value).filter(Boolean);
    const groups=H.g.slice();
    const areaMap={
      'Lengua Cast. y Literatura':'Lengua Castellana y Literatura',
      'Ctº del Medio Natural, Social y Cultural.':'Conocimiento del Medio',
      'Atención Educativa / Religión':'Religión / Atención Educativa',
      'Comunicación y Representación de la Realidad.':'Comunicación y Representación de la Realidad',
      'Descubrimiento y Exploración del Entorno.':'Descubrimiento y Exploración del Entorno',
      'Educación Plástica y Visual.':'Educación Artística','Música':'Educación Artística'
    };
    const areaFor=s=>areas.includes(s)?s:areaMap[s]||'Otro ámbito';
    const mode=document.createElement('div');
    mode.className='support-card';mode.style.marginBottom='16px';
    mode.innerHTML='<h3>Tipo de registro</h3><div class="support-actions"><button type="button" class="support-btn" id="bfModeSupport" aria-pressed="true">Apoyo y refuerzo educativo</button><button type="button" class="support-btn alt" id="bfModeSust" aria-pressed="false">Sustitución de profesorado</button></div>';
    sec.insertBefore(mode,supportGrid);
    const panel=document.createElement('div');
    panel.id='bfSustPanel';panel.className='support-grid';panel.hidden=true;panel.style.display='none';
    panel.innerHTML=
      '<div class="support-card"><h3>1. Datos de la sustitución</h3>'+
      '<div class="support-field"><label for="bfSustTeacher">Docente que realiza la sustitución *</label><select id="bfSustTeacher">'+rosterOpts+'</select><input id="bfSustTeacherOther" placeholder="Nombre y apellidos" hidden></div>'+
      '<div class="support-field"><label for="bfSustAbsent">Docente al que sustituye *</label><select id="bfSustAbsent">'+rosterOpts+'</select><input id="bfSustAbsentOther" placeholder="Nombre y apellidos" hidden></div>'+
      '<div class="support-field"><label for="bfSustDate">Fecha *</label><input id="bfSustDate" type="date" min="2026-09-10" max="2027-06-22"></div>'+
      '<p class="hint">El horario del docente ausente se consulta automáticamente. Puedes corregir el grupo o el área, o añadir una sesión no prevista.</p></div>'+
      '<div class="support-card"><h3>2. Clases que se sustituyen</h3><p id="bfSustInfo" role="status">Selecciona docente ausente y fecha.</p>'+
      '<label class="support-check"><input type="checkbox" id="bfSustAll"> Toda la mañana (todas las clases detectadas o añadidas)</label>'+
      '<div id="bfSustRows"></div><button type="button" class="support-btn alt" id="bfSustAdd">＋ Añadir tramo manualmente</button></div>'+
      '<div class="support-card" style="grid-column:1/-1"><h3>3. Confirmación</h3><p>Se guardará cada bloque de clases con su grupo y área. La sustitución quedará identificada en el registro, sin asignar valoraciones al alumnado.</p><div class="support-field"><label for="bfSustObs">Observaciones (opcional)</label><textarea id="bfSustObs"></textarea></div><div class="support-actions"><button type="button" class="support-btn" id="bfSustSave">💾 Guardar sustitución</button><button type="button" class="support-btn alt" id="bfSustReset">↺ Limpiar</button></div><div id="bfSustMsg" class="support-msg" role="status" aria-live="polite"></div></div>';
    supportGrid.after(panel);
    const style=document.createElement('style');style.textContent='#bfSustPanel [hidden]{display:none!important} #bfSustPanel .bf-sust-row{border:1px solid #dbe3ec;border-radius:12px;padding:12px;margin:10px 0;background:#f8fafc} #bfSustPanel .bf-sust-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px} #bfSustPanel .bf-sust-fields select{width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:8px;background:white;font:inherit} #bfSustPanel .bf-sust-fields label{font-size:.82rem} #bfSustPanel .bf-sust-remove{background:none;color:#b91c1c;border:0;text-decoration:underline;cursor:pointer;margin-top:8px} @media(max-width:550px){#bfSustPanel .bf-sust-fields{grid-template-columns:1fr}}';
    document.head.appendChild(style);
    const el=id=>sec.querySelector('#'+id);
    const val=id=>el(id).value.trim();
    const dateEl=el('bfSustDate'),rowsEl=el('bfSustRows'),save=el('bfSustSave'),all=el('bfSustAll');
    let rows=[],serial=0,busy=false;
    const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    if(today()>=dateEl.min&&today()<=dateEl.max)dateEl.value=today();
    function setMode(sust){
      supportGrid.style.display=sust?'none':'';
      panel.hidden=!sust;panel.style.display=sust?'grid':'none';
      el('bfModeSupport').classList.toggle('alt',sust);el('bfModeSust').classList.toggle('alt',!sust);
      el('bfModeSupport').setAttribute('aria-pressed',String(!sust));el('bfModeSust').setAttribute('aria-pressed',String(sust));
    }
    el('bfModeSupport').onclick=()=>setMode(false);el('bfModeSust').onclick=()=>setMode(true);
    function message(text,type='warn'){const m=el('bfSustMsg');m.textContent=text;m.className='support-msg'+(text?' '+type:'');}
    function name(id){return val(id)==='__otro__'?val(id+'Other'):val(id)}
    function dateValid(){return !!dateEl.value&&dateEl.checkValidity()}
    function teacherIndex(n){
      const p=staff.get(n);
      const aliases=p?p.aliases:[n];
      return H.t.findIndex(t=>aliases.some(a=>slug(a)===slug(t)));
    }
    function calc(n,iso){
      if(!n||!iso)return [];
      const day=new Date(iso+'T12:00:00Z').getUTCDay()-1,idx=teacherIndex(n);
      if(day<0||day>4||idx<0)return [];
      const found=new Map();
      for(const a of H.a){
        if(a[0]!==day||!a[4].includes(idx))continue;
        const subject=H.s[a[3]]||'';
        if(/^(direcci[oó]n|secretar[ií]a|jefatura|coordinaci[oó]n|recreo|vigilancia|reducci[oó]n|servicios complementarios)/i.test(subject))continue;
        // Algunos refuerzos están codificados por área con el grupo en el título.
        const gs=a[5].length?a[5].map(i=>H.g[i]):subject.startsWith('Refuerzo educativo · ')?[subject.split(' · ')[1]]:[];
        for(let slot=a[1];slot<a[1]+a[2]&&slot<tramos.length;slot++){
          for(const group of gs){
            if(!groups.includes(group))continue;
            const key=[slot,group,subject].join('|');
            if(!found.has(key))found.set(key,{id:++serial,slot,group,area:areaFor(subject),subject,checked:false,manual:false});
          }
        }
      }
      return [...found.values()].sort((a,b)=>a.slot-b.slot||a.group.localeCompare(b.group,'es'));
    }
    function syncAll(){const c=rows.filter(r=>r.checked).length;all.disabled=!rows.length;all.checked=rows.length>0&&c===rows.length;all.indeterminate=c>0&&c<rows.length}
    function render(){
      rowsEl.innerHTML=rows.map(r=>'<div class="bf-sust-row" data-id="'+r.id+'"><label class="support-check"><input type="checkbox" data-field="checked" '+(r.checked?'checked':'')+'> <b>'+enc(tramos[r.slot]||'Tramo manual')+'</b>'+(r.subject?' · '+enc(r.subject):'')+'</label><div class="bf-sust-fields"><label>Tramo<select data-field="slot">'+tramos.map((t,i)=>option(i,t)).join('')+'</select></label><label>Grupo<select data-field="group"><option value="">Seleccionar grupo…</option>'+groups.map(g=>option(g)).join('')+'</select></label><label>Área<select data-field="area"><option value="">Seleccionar área…</option>'+areas.map(a=>option(a)).join('')+'</select></label></div>'+(r.manual?'<button type="button" class="bf-sust-remove" data-remove="1">Quitar tramo</button>':'')+'</div>').join('');
      for(const item of rowsEl.children){const r=rows.find(x=>x.id===+item.dataset.id);for(const field of ['slot','group','area'])item.querySelector('[data-field="'+field+'"]').value=String(r[field]);}
      syncAll();
    }
    function refresh(){
      message('');
      const absent=name('bfSustAbsent');
      rows=dateValid()?calc(absent,dateEl.value):[];
      const i=el('bfSustInfo');
      if(!absent||!dateValid())i.textContent='Selecciona docente ausente y una fecha válida.';
      else if(!rows.length)i.textContent='Sin clases lectivas detectadas para este docente y fecha. Si hay una sustitución excepcional, añade los tramos manualmente.';
      else i.textContent=rows.length+' tramos detectados. Marca solo los que hayas cubierto o selecciona toda la mañana.';
      render();
    }
    for(const id of ['bfSustTeacher','bfSustAbsent']){
      el(id).addEventListener('change',()=>{el(id+'Other').hidden=val(id)!=='__otro__';if(id==='bfSustAbsent')refresh();});
    }
    el('bfSustAbsentOther').addEventListener('change',refresh);dateEl.addEventListener('change',refresh);
    all.addEventListener('change',()=>{rows.forEach(r=>r.checked=all.checked);render()});
    rowsEl.addEventListener('change',e=>{
      const item=e.target.closest('[data-id]'),field=e.target.dataset.field;if(!item||!field)return;
      const r=rows.find(x=>x.id===+item.dataset.id);if(!r)return;
      r[field]=field==='checked'?e.target.checked:field==='slot'?+e.target.value:e.target.value;
      if(field!=='checked'){r.checked=true;render()}else syncAll();
    });
    rowsEl.addEventListener('click',e=>{if(!e.target.dataset.remove)return;rows=rows.filter(r=>r.id!==+e.target.closest('[data-id]').dataset.id);render()});
    el('bfSustAdd').onclick=()=>{rows.push({id:++serial,slot:0,group:'',area:'',subject:'',checked:true,manual:true});render();};
    function reset(){
      if(busy)return;
      for(const id of ['bfSustTeacher','bfSustAbsent','bfSustTeacherOther','bfSustAbsentOther','bfSustObs'])el(id).value='';
      el('bfSustTeacherOther').hidden=true;el('bfSustAbsentOther').hidden=true;
      refresh();
    }
    el('bfSustReset').onclick=reset;
    function freeze(on){
      busy=on;
      for(const control of panel.querySelectorAll('button,input,select,textarea'))control.disabled=on;
      el('bfModeSupport').disabled=on;el('bfModeSust').disabled=on;
      if(!on)syncAll();
    }
    function key(date,absent,r){return [date,slug(absent),r.slot,r.group].join('|')}
    // Agrupar solo tramos consecutivos del mismo grupo y área.
    function blocks(selected){
      const result=[];
      const sorted=selected.slice().sort((a,b)=>a.group.localeCompare(b.group,'es')||a.area.localeCompare(b.area,'es')||a.subject.localeCompare(b.subject,'es')||a.slot-b.slot);
      for(const r of sorted){
        const prev=result[result.length-1];
        if(prev&&prev.group===r.group&&prev.area===r.area&&prev.subject===r.subject&&prev.rows[prev.rows.length-1].slot+1===r.slot)prev.rows.push(r);
        else result.push({group:r.group,area:r.area,subject:r.subject,rows:[r]});
      }
      return result.sort((a,b)=>a.rows[0].slot-b.rows[0].slot);
    }
    save.onclick=async()=>{
      if(busy)return;
      const teacher=name('bfSustTeacher'),absent=name('bfSustAbsent'),date=dateEl.value,obs=val('bfSustObs');
      if(!teacher||!absent||!dateValid())return message('Completa los dos docentes y la fecha.','err');
      if(slug(teacher)===slug(absent))return message('El docente sustituto y el ausente deben ser distintos.','err');
      const selected=rows.filter(r=>r.checked);
      if(!selected.length)return message('Selecciona al menos un tramo.','err');
      if(selected.some(r=>!r.group||!r.area||!tramos[r.slot]))return message('Completa grupo, área y tramo de todas las clases seleccionadas.','err');
      const keys=selected.map(r=>key(date,absent,r));
      if(new Set(keys).size!==keys.length)return message('Hay un grupo y tramo repetidos. Elimina o desmarca la fila duplicada.','err');
      let receipts;
      try{receipts=JSON.parse(localStorage.getItem(storageKey)||'{}');localStorage.setItem(storageKey,JSON.stringify(receipts));}
      catch(e){return message('No se puede utilizar el registro local de confirmaciones. Habilita el almacenamiento del navegador para evitar reenvíos.','err');}
      const pending=selected.filter(r=>receipts[key(date,absent,r)]==='pending');
      if(pending.length)return message('Hay tramos cuyo envío anterior no pudo confirmarse. Consulta con Dirección antes de repetirlos. Puedes desmarcarlos para guardar los restantes.','err');
      const unsent=selected.filter(r=>receipts[key(date,absent,r)]!=='saved');
      if(!unsent.length)return message('Estos tramos ya tienen confirmación de guardado en este navegador.','ok');
      const batches=blocks(unsent);
      let saved=0,ambiguous=false;
      freeze(true);
      try{
        for(const b of batches){
          const ids=b.rows.map(r=>key(date,absent,r));
          ids.forEach(k=>receipts[k]='pending');localStorage.setItem(storageKey,JSON.stringify(receipts));
          message('Guardando bloque '+(saved+1)+' de '+batches.length+'…');
          const info='SUSTITUCIÓN | Docente ausente: '+absent+(b.subject?' | Actividad del horario: '+b.subject:'');
          const payload={action:'support-set',curso:'26-27',grupo:b.group,sesion:b.rows.map(r=>tramos[r.slot]).join(', '),docente:teacher,area:b.area,fecha:date,lugar:'Dentro del aula',tipo:'Gran grupo',alumnado:'Todo el grupo',actitud:'No procede (sustitución)',dificultad:'No procede',contenido:info,observaciones:'ÁREA: '+b.area+' | '+info+' | '+(obs||'Sin observaciones')};
          ambiguous=true;
          const response=await fetch(API,{method:'POST',redirect:'follow',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
          const result=await response.json();
          if(!result.success){
            // No reintentar automáticamente: algunos errores pueden producirse tras grabar.
            throw new Error(result.error||'El servicio no confirmó el registro.');
          }
          ids.forEach(k=>receipts[k]='saved');localStorage.setItem(storageKey,JSON.stringify(receipts));ambiguous=false;saved++;
          b.rows.forEach(r=>r.checked=false);
        }
        message('Sustitución registrada correctamente. '+saved+' bloque(s) guardado(s)'+(selected.length-unsent.length?' y '+(selected.length-unsent.length)+' tramo(s) ya registrados':'')+'.','ok');
      }catch(e){
        message('Bloques confirmados: '+saved+'. '+(ambiguous?'Hay un envío sin confirmar; consulta con Dirección antes de volver a enviarlo. ':'')+(e.message||'Error de conexión.'),'err');
      }finally{render();freeze(false);}
    };
    refresh();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
