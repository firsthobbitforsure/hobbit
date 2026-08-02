async function api(path, opts={}){
  const res = await fetch('/api/' + path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, opts));
  if (!res.ok) {
    const e = await res.json().catch(()=>({ error: res.statusText }));
    throw e;
  }
  return res.json();
}

async function load(){
  const state = await api('state');
  renderUsers(state.users);
  renderOffers(state.offers, state.users);
  renderRequests(state.requests, state.offers, state.users);
}

function renderUsers(users){
  const el = document.getElementById('user-list');
  el.innerHTML = '';
  const ownerSelect = document.getElementById('offer-owner');
  ownerSelect.innerHTML = '';
  users.forEach(u => {
    const div = document.createElement('div');
    div.className = 'user';
    div.textContent = `${u.name} — ${u.points} pts`;
    el.appendChild(div);
    const opt = document.createElement('option'); opt.value = u.id; opt.textContent = u.name; ownerSelect.appendChild(opt);
  });
}

function renderOffers(offers, users){
  const el = document.getElementById('offer-list');
  el.innerHTML = '';
  offers.forEach(o => {
    const div = document.createElement('div');
    div.className = 'offer';
    const owner = users.find(u=>u.id===o.ownerId)?.name || 'Unknown';
    div.innerHTML = `<strong>${o.title}</strong> — ${o.price} pts<br><em>by ${owner}</em><p>${o.description||''}</p>`;
    const btn = document.createElement('button');
    btn.textContent = 'Request';
    btn.onclick = async ()=>{
      try{
        const requesterId = prompt('Enter your user ID (copy from user list option value)');
        if(!requesterId) return;
        await api('request', { method: 'POST', body: JSON.stringify({ requesterId, offerId: o.id }) });
        alert('Request created (points deducted). Provider will be credited when marked complete by admin action.');
        load();
      }catch(err){ alert(err.error || JSON.stringify(err)); }
    };
    div.appendChild(btn);
    el.appendChild(div);
  });
}

function renderRequests(requests, offers, users){
  const el = document.getElementById('request-list');
  el.innerHTML = '';
  requests.forEach(r => {
    const div = document.createElement('div');
    div.className = 'request';
    const offer = offers.find(o=>o.id===r.offerId);
    const requester = users.find(u=>u.id===r.requesterId)?.name || 'Unknown';
    const provider = users.find(u=>u.id===r.providerId)?.name || 'Unknown';
    div.innerHTML = `<strong>${offer?.title || 'offer'}</strong> — ${r.price} pts — ${r.status}<br>Requester: ${requester} — Provider: ${provider}`;
    if(r.status === 'ongoing'){
      const btn = document.createElement('button');
      btn.textContent = 'Mark Completed';
      btn.onclick = async ()=>{
        try{
          await api('complete', { method: 'POST', body: JSON.stringify({ requestId: r.id }) });
          load();
        }catch(err){ alert(err.error || JSON.stringify(err)); }
      };
      div.appendChild(btn);
    }
    el.appendChild(div);
  });
}

document.getElementById('register').onclick = async ()=>{
  const name = document.getElementById('username').value.trim();
  if(!name) return alert('enter name');
  try{ await api('register', { method: 'POST', body: JSON.stringify({ name }) }); load(); }catch(err){ alert(err.error||JSON.stringify(err)); }
};

document.getElementById('create-offer').onclick = async ()=>{
  const ownerId = document.getElementById('offer-owner').value;
  const title = document.getElementById('offer-title').value.trim();
  const desc = document.getElementById('offer-desc').value.trim();
  const price = Number(document.getElementById('offer-price').value) || 0;
  if(!ownerId||!title) return alert('owner and title required');
  try{ await api('offer', { method: 'POST', body: JSON.stringify({ ownerId, title, description: desc, price }) }); load(); }catch(err){ alert(err.error||JSON.stringify(err)); }
};

load();
