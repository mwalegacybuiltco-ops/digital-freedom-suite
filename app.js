// DFS — Content Studio (Step‑by‑Step), offline
const TABS = [
  {id:'guide', label:'Start Here'},
  {id:'studio', label:'Content Studio'},
  {id:'calendar', label:'Calendar'},
  {id:'hooks', label:'Hooks'},
  {id:'captions', label:'Captions'},
  {id:'utm', label:'UTM'},
  {id:'hashtags', label:'Hashtags'},
  {id:'checklists', label:'Checklists'}
];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const Store = {
  get: (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d)),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  del: (k) => localStorage.removeItem(k)
};

// Tabs
const tabsEl = document.getElementById('tabs');
TABS.forEach(t => {
  const b = document.createElement('button');
  b.textContent = t.label;
  b.onclick = () => switchTab(t.id);
  tabsEl.appendChild(b);
});
function switchTab(id) {
  $$('#tabs button').forEach((b,i) => b.classList.toggle('active', TABS[i].id===id));
  $$('main section').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  Store.set('activeTab', id);
}
switchTab(Store.get('activeTab','guide'));

// ------------------ Content Studio ------------------
const stKey = 'dfs_studio_rows_sbs';
const spintax = (str) => str.replace(/\{([^{}]+)\}/g, (_, group) => {
  const parts = group.split('|').map(s=>s.trim());
  return parts[Math.floor(Math.random()*parts.length)];
});
const templates = {
  hook: [
    "What if {your next chapter|the next 30 days} paid you to live it?",
    "I built income with Wi‑Fi and willpower — want the {blueprint|map|checklist}?",
    "If your phone can scroll, it can sell. Here’s how…",
    "The day I had ${nPain||'$130'} left changed everything — here’s why.",
    "{Stop guessing|No more posting & praying}. Try this {simple|repeatable} system."
  ],
  caption_sales_psych: (v) => `HOOK: ${v.hook}

I get it — you’re skeptical. So was I. ${v.pain ? "I was stuck " + v.pain + "." : ""}

Reframe: you don’t need more hustle — you need a system.

Solution: ${v.offer} shows ${v.audience||'you'} how to build income from Wi‑Fi with a done‑for‑you backbone.

Future you: ${v.outcome || 'more freedom and predictable sales'}.

Urgency: Seats are limited for this drop.

CTA: ${v.cta || 'DM “ELITE” for the call link.'}

— MWA LegacyBuiltCO`,
  caption_story: (v) => `BEFORE: ${v.pain || 'I was posting without results'}.
TURNING POINT: I found a system, learned the skills, and started building with intention.
AFTER: ${v.outcome || 'consistent sales from socials'}.

Want in? ${v.cta || 'DM “ELITE” for the call link.'}

— MWA LegacyBuiltCO`,
  caption_list: (v) => `5 things ${v.audience||'creators'} miss about building online:
1) Systems > willpower
2) Offers with strong commissions move faster
3) Story builds trust
4) Simple > complicated funnels
5) Track with UTM links

Grab ${v.offer || 'the toolkit'} and ${v.cta || 'DM “ELITE” to start.'}

— MWA LegacyBuiltCO`
};
function toHashtags(niche, audience, offer){
  const base = ["#digitalfreedom","#mwalegacybuiltco","#entrepreneur","#contentcreator","#onlinemarketing","#socialselling"];
  const extra = [niche, audience, offer].filter(Boolean).map(s=>"#"+s.toLowerCase().replace(/[^a-z0-9]+/g,''));
  return [...new Set(base.concat(extra))].slice(0,12);
}
function makeHook(v){
  let t = templates.hook[Math.floor(Math.random()*templates.hook.length)];
  t = t.replace('${nPain||\'$130\'}', v.nPain || '$130');
  return spintax(t);
}
function makeCaption(v){
  const kinds = ['caption_sales_psych','caption_story','caption_list'];
  const f = kinds[Math.floor(Math.random()*kinds.length)];
  return templates[f](v);
}
function generateRows(v, count){
  const rows = [];
  for(let i=0;i<count;i++){
    const hook = makeHook(v);
    const caption = makeCaption({...v, hook});
    const tags = toHashtags(v.niche, v.audience, v.offer).join(' ');
    rows.push({hook, caption, hashtags: tags, platform: v.platform || 'instagram'});
  }
  return rows;
}
function renderStudio(){
  const rows = Store.get(stKey, []);
  const tbody = document.querySelector('#st-table tbody');
  tbody.innerHTML='';
  rows.forEach((r, idx)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${idx+1}</td>
      <td>${r.hook.replace(/</g,'&lt;')}</td>
      <td><div style="white-space:pre-wrap">${r.caption.replace(/</g,'&lt;')}</div></td>
      <td><div style="white-space:pre-wrap">${r.hashtags}</div></td>
      <td class="right">
        <button class="btn ghost" data-copy="${idx}">Copy</button>
        <button class="btn secondary" data-save="${idx}">Save to Calendar</button>
        <button class="btn ghost" data-del="${idx}">Delete</button>
      </td>`;
    tbody.appendChild(tr);
  });
  tbody.onclick = async (e)=>{
    const copy = e.target.getAttribute('data-copy');
    const save = e.target.getAttribute('data-save');
    const del = e.target.getAttribute('data-del');
    const rows = Store.get(stKey, []);
    if(copy!==null){
      const r = rows[+copy];
      const text = `HOOK: ${r.hook}\n\n${r.caption}\n\n${r.hashtags}`;
      await navigator.clipboard.writeText(text);
      alert('Copied!');
    }
    if(save!==null){
      const r = rows[+save];
      const cal = Store.get('dfs_calendar_sbs', []);
      const today = new Date().toISOString().slice(0,10);
      cal.push({date: today, platform: r.platform, stage:'Awareness', topic:r.hook, caption:r.caption + '\\n\\n' + r.hashtags});
      Store.set('dfs_calendar_sbs', cal);
      alert('Saved to Calendar for today.');
    }
    if(del!==null){
      rows.splice(+del,1);
      Store.set(stKey, rows);
      renderStudio();
    }
  }
}
document.getElementById('st-generate').onclick = () => {
  const v = {
    niche: $('#st-niche').value.trim(),
    audience: $('#st-audience').value.trim(),
    offer: $('#st-offer').value.trim(),
    pain: $('#st-pain').value.trim(),
    outcome: $('#st-outcome').value.trim(),
    tone: $('#st-tone').value,
    platform: $('#st-platform').value,
    format: $('#st-format').value,
    nPain: '',
    cta: 'DM “ELITE” for the call link.'
  };
  const count = Math.max(1, Math.min(20, parseInt($('#st-variants').value||'5',10)));
  const rows = Store.get(stKey, []);
  rows.push(...generateRows(v, count));
  Store.set(stKey, rows);
  renderStudio();
};
document.getElementById('st-export').onclick = () => {
  const rows = Store.get(stKey, []);
  const header = ['hook','caption','hashtags','platform'];
  const csv = [header.join(',')].concat(rows.map(r=> header.map(h=> `"${String(r[h]).replace(/"/g,'""')}"`).join(','))).join('\\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dfs_content.csv';
  a.click();
};
document.getElementById('st-clear').onclick = () => { if (confirm('Clear generated items?')) { Store.del(stKey); renderStudio(); } };
renderStudio();

// ------------------ Calendar ------------------
const calKey = 'dfs_calendar_sbs';
function renderCalendar() {
  const items = Store.get(calKey, []);
  const tbody = $('#cal-table tbody');
  tbody.innerHTML = '';
  items.sort((a,b)=>a.date.localeCompare(b.date));
  items.forEach((it, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${it.date||''}</td><td>${it.platform||''}</td><td>${it.stage||''}</td><td>${it.topic||''}</td>
      <td class="right"><button class="btn ghost" data-i="${idx}">Open</button> <button class="btn secondary" data-del="${idx}">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  tbody.onclick = (e) => {
    const i = e.target.getAttribute('data-i');
    const d = e.target.getAttribute('data-del');
    if (i !== null) {
      const items = Store.get(calKey, []);
      const it = items[i];
      $('#cal-date').value = it.date||'';
      $('#cal-platform').value = it.platform||'';
      $('#cal-topic').value = it.topic||'';
      $('#cal-stage').value = it.stage||'Awareness';
      $('#cal-caption').value = it.caption||'';
      switchTab('calendar');
    }
    if (d !== null) {
      const arr = Store.get(calKey, []);
      arr.splice(+d,1);
      Store.set(calKey, arr);
      renderCalendar();
    }
  };
}
$('#cal-add').onclick = () => {
  const it = {
    date: $('#cal-date').value,
    platform: $('#cal-platform').value.trim(),
    topic: $('#cal-topic').value.trim(),
    stage: $('#cal-stage').value,
    caption: $('#cal-caption').value.trim()
  };
  const arr = Store.get(calKey, []);
  arr.push(it);
  Store.set(calKey, arr);
  renderCalendar();
  ['#cal-topic','#cal-caption'].forEach(s=>$(s).value='');
};
$('#cal-export').onclick = () => {
  const data = JSON.stringify(Store.get(calKey, []), null, 2);
  const blob = new Blob([data], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'dfs_calendar.json';
  a.click();
};
// Import
$('#cal-import').onclick = () => { document.getElementById('cal-import-file').click(); };
document.getElementById('cal-import-file').addEventListener('change', (e)=>{
  const file = e.target.files[0];
  if (!file) return;
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const arr = JSON.parse(fr.result);
      if (!Array.isArray(arr)) throw new Error('Invalid file');
      Store.set(calKey, arr);
      renderCalendar();
      alert('Calendar imported!');
    } catch (err) {
      alert('Import failed: ' + err.message);
    }
  };
  fr.readAsText(file);
});
$('#cal-clear').onclick = () => { if (confirm('Clear all calendar items?')) { Store.del(calKey); renderCalendar(); } };
renderCalendar();

// ------------------ Hooks ------------------
const hookBank = {
  curiosity: [
    "What if your next chapter pays you to live it?",
    "I built income with Wi‑Fi and willpower — want the blueprint?",
    "If your phone can scroll, it can sell. Here’s how…"
  ],
  proof: [
    "From fifth‑wheel Wi‑Fi to five‑figure months — here’s the system.",
    "Screenshots don’t build trust — stories + systems do."
  ],
  pain: [
    "Tired of posting and praying? Switch to a system.",
    "If corporate can change your pay overnight, build something they can’t touch."
  ],
  story: [
    "It started on a couch in a mobile home — then I found a better way."
  ],
  disruptive: [
    "It’s not MLM. It’s a real digital system with strong commissions."
  ]
};
$('#hook-gen').onclick = () => {
  const tone = $('#hook-tone').value;
  const topic = $('#hook-topic').value.trim();
  const bank = hookBank[tone] || hookBank.curiosity;
  const seed = bank[Math.floor(Math.random()*bank.length)];
  $('#hook-output').value = topic ? `${seed} (${topic})` : seed;
};
$('#hook-copy').onclick = async () => { await navigator.clipboard.writeText($('#hook-output').value); alert('Copied!'); };

// ------------------ Captions ------------------
function buildCaption() {
  const framework = $('#cap-framework').value;
  const offer = $('#cap-offer').value || 'this offer';
  const notes = $('#cap-notes').value || '';
  const CTA = "DM “ELITE” for the call link.";
  if (framework==='sales_psychology') {
    return `HOOK: ${$('#hook-output').value || 'Stop posting & praying — try this.'}

Mirror: I get it — skeptical is smart. ${notes}
Reframe: You don’t need more hustle; you need a system.
Solution: ${offer} shows you how to build income from Wi‑Fi with a done‑for‑you backbone.
Future: More time, more purpose, more peace.
Urgency: Spots are limited.
CTA: ${CTA}`;
  } else if (framework==='story_3act') {
    return `BEFORE: I was posting with no plan.
TURNING POINT: I learned the system and stuck to it. ${notes}
AFTER: Predictable content → predictable sales.

${CTA}`;
  } else if (framework==='value_list') {
    return `5 keys I wish I knew:
1) Systems > willpower
2) Proof > promises
3) Short hooks first line
4) Simple funnels win
5) Track with UTM

${CTA}`;
  } else {
    return `I used to think ${offer} was just another course.
Then I saw the system and support. ${notes}
Now I build a business that moves with me.

${CTA}`;
  }
}
$('#cap-build').onclick = () => { $('#cap-output').value = buildCaption(); };
$('#cap-copy').onclick = async () => { await navigator.clipboard.writeText($('#cap-output').value); alert('Copied!'); };

// ------------------ UTM ------------------
function buildUTM() {
  const base = $('#utm-base').value.trim().replace(/\/$/,'');
  if (!base) return '';
  const p = new URL(base);
  const params = new URLSearchParams(p.search);
  const set = (k,v)=>{ if(v) params.set(k,v); };
  set('utm_source', $('#utm-source').value.trim());
  set('utm_medium', $('#utm-medium').value.trim());
  set('utm_campaign', $('#utm-campaign').value.trim());
  set('utm_content', $('#utm-content').value.trim());
  p.search = params.toString();
  return p.toString();
}
$('#utm-build').onclick = () => { $('#utm-output').value = buildUTM(); };
$('#utm-copy').onclick = async () => { await navigator.clipboard.writeText($('#utm-output').value); alert('Copied!'); };

// ------------------ Hashtags ------------------
const tagKey = 'dfs_hashtags_sbs';
function renderTags() {
  const data = Store.get(tagKey, []);
  const tbody = $('#tag-table tbody');
  tbody.innerHTML = '';
  data.forEach((b,i)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${b.topic}</td><td><div class="flex">${b.tags.map(t=>`<span class="pill">${t}</span>`).join('')}</div></td>
    <td class="right"><button class="btn ghost" data-copy="${i}">Copy</button> <button class="btn secondary" data-del="${i}">Delete</button></td>`;
    tbody.appendChild(tr);
  });
  tbody.onclick = async (e) => {
    const copy = e.target.getAttribute('data-copy');
    const del = e.target.getAttribute('data-del');
    if (copy!==null) {
      const data = Store.get(tagKey, []);
      await navigator.clipboard.writeText(data[copy].tags.join(' '));
      alert('Hashtags copied!');
    }
    if (del!==null) {
      const data = Store.get(tagKey, []);
      data.splice(+del,1);
      Store.set(tagKey, data);
      renderTags();
    }
  };
}
$('#tag-save').onclick = () => {
  const topic = $('#tag-topic').value.trim() || 'General';
  const tags = $('#tag-list').value.trim().split(/\\s+/).filter(Boolean);
  const data = Store.get(tagKey, []);
  data.unshift({topic, tags});
  Store.set(tagKey, data.slice(0,50));
  renderTags();
  $('#tag-topic').value=''; $('#tag-list').value='';
};
$('#tag-clear').onclick = () => { if (confirm('Clear all hashtag buckets?')) { Store.del(tagKey); renderTags(); } };
renderTags();

// ------------------ Checklists ------------------
const clKey = 'dfs_checklists_sbs';
let currentCL = {title:'Daily Visibility', items:[
  {text:'Post 1 value piece', done:false},
  {text:'Post 1 proof/story', done:false},
  {text:'Engage 15 minutes', done:false},
  {text:'DM 5 follow-ups', done:false},
  {text:'Update tracker + UTM', done:false}
]};
function renderCL() {
  const root = document.getElementById('cl-container');
  const all = Store.get(clKey, [currentCL]);
  root.innerHTML = '';
  all.forEach((cl, idx)=>{
    const card = document.createElement('div');
    card.className='card';
    card.innerHTML = `<div class="grid2"><h3>${cl.title}</h3><button class="btn ghost" data-del="${idx}">Delete</button></div>
    <div>` + cl.items.map((it,i)=>`
      <div class="checklist-item">
        <input type="checkbox" data-id="${idx}:${i}" ${it.done?'checked':''}>
        <span>${it.text}</span>
      </div>
    `).join('') + `</div>`;
    root.appendChild(card);
  });
  root.onclick = (e) => {
    const id = e.target.getAttribute('data-id');
    const del = e.target.getAttribute('data-del');
    if (id) {
      const [ci, ii] = id.split(':').map(Number);
      const all = Store.get(clKey, [currentCL]);
      all[ci].items[ii].done = !all[ci].items[ii].done;
      Store.set(clKey, all);
      renderCL();
    }
    if (del!==null) {
      const all = Store.get(clKey, [currentCL]);
      all.splice(+del,1);
      Store.set(clKey, all);
      renderCL();
    }
  }
}
$('#cl-new').onclick = () => {
  currentCL = {title: $('#cl-title').value || 'New Checklist', items: []};
  const all = Store.get(clKey, []);
  all.unshift(currentCL);
  Store.set(clKey, all);
  renderCL();
};
$('#cl-save').onclick = () => {
  const all = Store.get(clKey, []);
  Store.set(clKey, all);
  alert('Saved!');
};
$('#cl-clear').onclick = () => { if (confirm('Clear all checklists?')) { Store.del(clKey); renderCL(); } };
$('#cl-item').addEventListener('keydown', (e)=>{
  if (e.key==='Enter') {
    e.preventDefault();
    const txt = e.target.value.trim();
    if (!txt) return;
    const all = Store.get(clKey, [currentCL]);
    if (!all.length) all.push({title: $('#cl-title').value || 'Checklist', items:[]});
    all[0].items.push({text:txt, done:false});
    Store.set(clKey, all);
    e.target.value='';
    renderCL();
  }
});
renderCL();
