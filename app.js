import { onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";
import { submissionsCol } from './firebase-init.js';

const pillWrap = document.getElementById('pills');
const empty = document.getElementById('empty');

// RENDER-START
function buildItem(item){
  const el = document.createElement('div');
  el.className = 'item';
  el.title = item.team + (item.desc ? ' — ' + item.desc : '');
  el.style.animationDelay = (-Math.random() * 5).toFixed(2) + 's';

  let card;
  if(item.thumbnail){
    card = document.createElement('div');
    card.className = 'thumb-card';
    const img = document.createElement('img');
    img.src = item.thumbnail;
    img.alt = item.team;
    img.loading = 'lazy';
    card.appendChild(img);
  } else {
    card = document.createElement('div');
    card.className = 'name-card';
    const span = document.createElement('span');
    span.textContent = item.team;
    card.appendChild(span);
  }
  el.appendChild(card);

  // Caption sits BELOW the card (never over a neighbour) and is always visible.
  const cap = document.createElement('div');
  cap.className = 'caption';
  const title = document.createElement('div');
  title.className = 'caption-title';
  title.textContent = item.team;
  cap.appendChild(title);
  if(item.desc){
    const d = document.createElement('div');
    d.className = 'caption-desc';
    d.textContent = item.desc;
    cap.appendChild(d);
  }
  el.appendChild(cap);

  el.addEventListener('click', () => window.open(item.link, '_blank', 'noopener'));
  return el;
}

function renderAll(items, wrap){
  wrap.innerHTML = '';
  items.forEach((item, i) => {
    const el = buildItem(item);
    if(i < items.length - 1){
      // Arrow lives inside the item so it can never wrap onto a row by itself.
      const arrow = document.createElement('span');
      arrow.className = 'pill-arrow';
      arrow.textContent = '→';
      el.appendChild(arrow);
    }
    wrap.appendChild(el);
  });
}
// RENDER-END

onSnapshot(query(submissionsCol, orderBy('timestamp', 'asc')), (snap)=>{
  const items = snap.docs.map(d => d.data());

  if(items.length === 0){
    pillWrap.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  renderAll(items, pillWrap);
}, (err)=>{ console.error('submissions listener error', err); });
