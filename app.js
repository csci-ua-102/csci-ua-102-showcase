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

// Display order = order of the registration sheet. Anything not listed here
// (a team added later) goes at the end, in the order it was submitted.
const ORDER = [
  'TREEE','Gamers Gang','Owasha','First In, First Out','Heap in Motion',
  'Binary Search Tree Visualizer','Parsing Exhibition','Resizable Array Game',
  'Stand Clear of the Closing Doors','QueueLab','Climbing the Stock Market',
  'OPSEC','tree-Balance','Linked and Stacked','sorting lab','Arc','Linklist'
].map(n => n.toLowerCase());
const rank = t => { const i = ORDER.indexOf((t || '').trim().toLowerCase()); return i < 0 ? 1e6 : i; };

onSnapshot(query(submissionsCol, orderBy('timestamp', 'asc')), (snap)=>{
  const items = snap.docs.map(d => d.data())
    .map((d, i) => ({d, i}))
    .sort((a, b) => rank(a.d.team) - rank(b.d.team) || a.i - b.i)
    .map(x => x.d);

  if(items.length === 0){
    pillWrap.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  renderAll(items, pillWrap);
}, (err)=>{ console.error('submissions listener error', err); });
