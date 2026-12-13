function setupFlightLog({onOpen,onClose,preview}) {
  const { visits, places, title, same } = itinerary;
  const dialog = document.getElementById('flightLog');
  const $ = s => dialog.querySelector(s);
  const gaps = visits.filter(v=>v.gap).length;
  dialog.innerHTML = `
    <div class="log-top">
      <div class="log-head">
        <h2 id="logTitle">Flight <em>log.</em></h2>
        <button id="closeLog" aria-label="Close flight log" autofocus>×</button>
      </div>
      <p>What happened <strong>after</strong> each stop? Choose <strong>Continue</strong> for a direct trip to the next place, or pick where I returned first. These are travel stops, including drives. Suggested returns come from the map’s departure points.</p>
      <div class="filters">
        <div id="filters" role="group" aria-label="Show visits">
          <button data-tab="gaps" aria-pressed="false">Original gaps · ${gaps}</button>
          <button data-tab="all" aria-pressed="true">All · ${visits.length}</button>
          <button data-tab="pending" aria-pressed="false">To review</button>
        </div>
        <input id="query" type="search" placeholder="Search year or place" aria-label="Search by year or place">
        <strong id="reviewProgress"></strong>
      </div>
    </div>
    <div class="log-scroll">
      <div class="log-columns"><span>After this stop</span><span>Next listed stop</span><span>What happened in between?</span></div>
      <div id="logRows"></div>
      <p id="empty" hidden>No matching stops in this view.</p>
    </div>
    <div class="log-bottom">
      <p id="saveStatus" role="status"></p>
      <div><input id="loadLog" type="file" accept=".json,application/json" hidden>
        <button id="importLog">Import</button>
        <button id="csvLog">CSV</button>
        <button id="exportLog">Export log</button>
      </div>
    </div>`;
  let tab='all', selected=null, changed=false;
  if (!itinerary.editable) {
    $('.log-top p').textContent='Follow my trips by air and overland. Select Preview to watch the route after a stop.';
    $('#filters').hidden=true;
    $('.log-bottom').hidden=true;
    $('.log-columns span:last-child').textContent='Onward route';
  }
  const edited = item => item && item.action !== 'pending';
  const sorted=[...places.slice(0,4), ...places.slice(4).sort((a,b)=>a.place.localeCompare(b.place))];
  const arrivals=()=>itinerary.build(itinerary.draft).legs.filter(leg=>leg.type==='visit');
  function showOrigins() {
    const rows=$('#logRows').children;
    arrivals().forEach(({from},i)=>{
      const label=rows[i].querySelector('.departure');
      label.textContent='From '+title(from);
      label.title=from.place;
    });
  }
  function message(text) {
    $('#saveStatus').textContent=text || itinerary.warning || 'Saved in this browser only. Export the log to keep a copy or send it back.';
  }
  function counts() {
    const count=Object.values(itinerary.draft).filter(edited).length;
    $('#reviewProgress').textContent=count+' / '+visits.length+' reviewed';
    $('[data-tab="pending"]').textContent='To review · '+(visits.length-count);
    document.getElementById('logCount').textContent=itinerary.editable && count ? count+'/'+visits.length : visits.length+' stops';
  }
  function showRows() {
    const term=$('#query').value.trim().toLowerCase();
    let shown=0;
    for (const row of $('#logRows').children) {
      const {stop,gap}=visits[Number(row.dataset.index)];
      const item=itinerary.draft[stop.id];
      const text=row.dataset.search+' '+(item?.via || '').toLowerCase();
      row.hidden=(tab==='gaps' && !gap) || (tab==='pending' && edited(item)) || !text.includes(term);
      if (!row.hidden) shown++;
    }
    $('#empty').hidden=shown>0;
    $('#empty').textContent=!term && tab==='pending' ? 'All stops reviewed. Export the log to keep a copy.' : 'No matching stops in this view.';
  }
  function rowFor({stop,next,gap},index) {
    const row=document.createElement('article');
    row.className='log-row';
    row.dataset.index=index;
    row.dataset.search=[stop.when,stop.year,stop.place,stop.short,next?.place,next?.short,gap?.place,gap?.short,stop.region].join(' ').toLowerCase();
    // Only original site content is templated. Imported notes are assigned as values.
    row.innerHTML=`
      <div class="after"><small>${String(index+1).padStart(2,'0')} · ${stop.when || stop.year}</small><strong>${title(stop)}</strong><span class="departure"></span></div>
      <div class="onward"><small>${next?.when || (next ? next.year : 'No later stop')}</small>${next ? title(next) : 'End of log'}</div>
      <div class="actions">
        <div class="options">
          <button class="continue">${next ? 'Continue' : 'End here'}</button>
          ${gap ? '<button class="suggestion">Return to '+title(gap)+'</button>' : ''}
          <select aria-label="Return destination after ${stop.place}, ${stop.when}">
            <option value="">${gap?'Other…':'Return to…'}</option>
          </select>
        </div>
        <div class="annotation">
          <span></span>
          <button class="clear">Undo</button><button class="note">Note</button><button class="preview">Preview ↗</button>
        </div>
        <textarea rows="2" maxlength="500" placeholder="Add a detail, such as a train ride, airport or missing stop" aria-label="Notes after ${stop.place}" hidden></textarea>
      </div>`;
    const find=s=>row.querySelector(s);
    const select=find('select'), note=find('textarea');
    for (const p of sorted) if (!same(p,stop) && (!gap || !same(p,gap))) select.add(new Option(p.place,p.place));
    function refresh() {
      const item=itinerary.draft[stop.id];
      const via=item?.action==='return' ? item.via : '';
      const suggested=gap && via===gap.place;
      select.value=suggested ? '' : via;
      select.classList.toggle('chosen',!!select.value);
      find('.continue').setAttribute('aria-pressed',item?.action==='continue');
      find('.suggestion')?.setAttribute('aria-pressed',!!suggested);
      find('.clear').hidden=!edited(item);
      if (note.value!==(item?.note||'')) note.value=item?.note||'';
      find('.note').textContent=note.value?'Note •':'Note';
      row.classList.toggle('reviewed',!!edited(item));
      find('.annotation span').textContent=edited(item) ?
        (via?'✓ Via '+title(places.find(p=>p.place===via)) : next?'✓ Direct':'✓ End here') :
        gap?'Suggested return':next?'Assumed direct':'No return recorded';
    }
    function update(action,via='') {
      const value={action,via,note:note.value};
      const draft={...itinerary.draft};
      if (action==='pending' && !value.note) delete draft[stop.id];
      else draft[stop.id]=value;
      itinerary.save(draft);
      changed=true;
      refresh();counts();message();
      if (document.activeElement!==note) showOrigins();
      if (tab==='pending' && edited(value) && document.activeElement!==note) {
        const target = row.nextElementSibling;
        showRows();
        let closest=target;
        while (closest?.hidden) closest=closest.nextElementSibling;
        closest?.querySelector('button').focus({preventScroll:true});
      }
    }
    find('.continue').onclick=()=>update('continue');
    if (gap) find('.suggestion').onclick=()=>update('return',gap.place);
    select.onchange=()=>select.value ? update('return',select.value) : update('pending');
    find('.clear').onclick=()=>update('pending');
    find('.preview').onclick=()=>{selected=stop.id; dialog.close();};
    find('.note').onclick=()=>{note.hidden=!note.hidden;if (!note.hidden) note.focus();};
    note.oninput=()=>{
      const current=itinerary.draft[stop.id];
      update(current?.action || 'pending',current?.via);
    };
    refresh();
    if (!itinerary.editable) {
      find('.options').remove();
      find('.note').remove();
      find('.clear').remove();
      note.remove();
    }
    return row;
  }
  function render() {
    $('#logRows').replaceChildren(...visits.map(rowFor));
    showOrigins();showRows();counts();message();
  }
  function open() {
    onOpen();
    if (!$('#logRows').children.length) render();
    dialog.showModal();
  }
  counts();
  document.getElementById('openLog').onclick=open;
  $('#closeLog').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{
    if (location.hash==='#log') location.hash='';
    if (changed || selected) onClose();
    if (selected) preview(selected);
    selected=null; changed=false;
  });
  $('#query').oninput=showRows;
  for (const button of dialog.querySelectorAll('[data-tab]')) button.onclick=()=>{
    tab=button.dataset.tab;
    for (const b of dialog.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed',b===button);
    showRows();
    $('.log-scroll').scrollTop=0;
  };
  function download(content,type,name) {
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([content],{type}));
    link.download='John-travel-log.'+name;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  }
  $('#exportLog').onclick=()=>{
    const stops=arrivals().map(({stop,from},i)=>({
      id:stop.id, date:stop.when, from:from.place, stop:stop.place,
      next:visits[i].next?.place || null, suggestedVia:visits[i].gap?.place || null,
      ...(itinerary.draft[stop.id] || {action:'pending',via:'',note:''})
    }));
    download(JSON.stringify({version:1,stops},null,2),'application/json','json');
  };
  $('#csvLog').onclick=()=>{
    const rows=[['ID','Date','From (preview)','After stop','Next listed stop','Old map suggestion','Decision','Return to','Notes']];
    const legs=arrivals();
    for (const [i,{stop,next,gap}] of visits.entries()) {
      const value=itinerary.draft[stop.id];
      rows.push([stop.id,stop.when,legs[i].from.place,stop.place,next?.place||'',gap?'Via '+gap.place:next?'Direct':'Open',
        value?.action || 'pending',value?.via || '',value?.note || '']);
    }
    const quote=s=>'"'+String(s).replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"';
    download('\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n'),'text/csv;charset=utf-8','csv');
  };
  $('#importLog').onclick=()=>$('#loadLog').click();
  $('#loadLog').onchange=async event=>{
    const file=event.target.files[0];
    if (!file) return;
    event.target.value='';
    try {
      if (file.size>300000) throw Error();
      const {version,stops}=JSON.parse(await file.text());
      if (version!==1 || !Array.isArray(stops) || stops.length!==visits.length ||
          stops.some((s,i)=>s.id!==visits[i].stop.id || s.stop!==visits[i].stop.place || s.date!==visits[i].stop.when)) throw Error();
      const input=itinerary.validate(Object.fromEntries(stops.map(s=>[s.id,s])));
      if (Object.keys(itinerary.draft).length && !confirm('Replace this browser’s review with the selected log?')) return;
      itinerary.save(input); changed=true; render();
    } catch { message('Import failed. Choose a JSON file from Export log. Your review is unchanged.'); }
  };
  if (location.hash==='#log') open();
  window.addEventListener('hashchange',()=>{if (location.hash==='#log' && !dialog.open) open();});
}
