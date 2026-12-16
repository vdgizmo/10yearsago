/* ================= CONFIGURAÇÃO =================
   Estrutura sugerida ao lado deste arquivo:
   album/etiqueta.png   -> imagem da etiqueta do CD (quadrada)
   album/encarte/01.jpg, 02.jpg ...  -> páginas do encarte (01 = capa)
   music/*.mp3  (pasta music na raiz, ao lado do arquivo)
*/
const CONFIG = {
  etiqueta: 'album/etiqueta.png',
  encarte: ['album/encarte/01.jpg','album/encarte/02.jpg','album/encarte/03.jpg','album/encarte/04.jpg',
            'album/encarte/05.jpg','album/encarte/06.jpg','album/encarte/07.jpg','album/encarte/08.jpg',
            'album/encarte/09.jpg','album/encarte/10.jpg','album/encarte/11.jpg','album/encarte/12.jpg',
            'album/encarte/13.jpg','album/encarte/14.jpg','album/encarte/15.jpg','album/encarte/16.jpg',
            'album/encarte/17.jpg','album/encarte/18.jpg','album/encarte/19.jpg','album/encarte/20.jpg',
            'album/encarte/21.jpg','album/encarte/22.jpg','album/encarte/23.jpg','album/encarte/24.jpg',
            'album/encarte/25.jpg','album/encarte/26.jpg','album/encarte/27.jpg','album/encarte/28.jpg',
            'album/encarte/29.jpg','album/encarte/30.jpg','album/encarte/31.jpg','album/encarte/32.jpg',
            'album/encarte/33.jpg','album/encarte/34.jpg','album/encarte/35.jpg','album/encarte/36.jpg',
            'album/encarte/37.jpg','album/encarte/38.jpg','album/encarte/39.jpg','album/encarte/40.jpg'],
  faixas: [
    {titulo:'Promises', src:'music/01.mp3'},
    {titulo:'Vampire!', src:'music/02.mp3'},
    {titulo:'Watcha tryna prove?', src:'music/03.mp3'},
    {titulo:'Sunburn blister', src:'music/04.mp3'},
    {titulo:'Polaroid meteor', src:'music/05.mp3'},
    {titulo:'Back home', src:'music/06.mp3'},
    {titulo:'Aline', src:'music/07.mp3'},
    {titulo:'After you', src:'music/08.mp3'},
    {titulo:'The quiet be', src:'music/09.mp3'},
    {titulo:'Dead battery', src:'music/10.mp3'},
    {titulo:'Dead flowers (Lily)', src:'music/11.mp3'},
    {titulo:'Hazel', src:'music/12.mp3'},
    {titulo:'Lily in the garden', src:'music/13.mp3'},
    {titulo:'Cold bitch', src:'music/14.mp3'},
    {titulo:'Tell me you love me again', src:'music/15.mp3'},
    {titulo:'Count your winnings', src:'music/16.mp3'},
    {titulo:'Venlafaxine', src:'music/17.mp3'},
    {titulo:'I still feel you (demo)', src:'music/18.mp3'}
  ]
};

/* ================= ENCARTE ================= */
const book = document.getElementById('book');
const pages = CONFIG.encarte;
const nSheets = Math.ceil(pages.length / 2);   // folha: frente = pág. 2i, verso = pág. 2i+1
let flipped = 0;                               // folhas já viradas

function face(i, cls){
  const f = document.createElement('div');
  f.className = 'face ' + cls;
  if (i < pages.length){
    f.innerHTML = `<span>Página ${i+1}</span><img src="${pages[i]}" alt="" onerror="this.remove()">`;
  }
  return f;
}
const sheets = [];
for (let i = 0; i < nSheets; i++){
  const s = document.createElement('div');
  s.className = 'sheet';
  s.append(face(2*i, 'front'), face(2*i+1, 'back'));
  book.append(s); sheets.push(s);
}
function renderBook(){
  if (mql.matches) return;
  sheets.forEach((s,i) => {
    const isFlipped = i < flipped;
    s.classList.toggle('flipped', isFlipped);
    // pilha: não viradas (esquerda->direita) e viradas ficam em ordem correta
    setTimeout(() => s.style.zIndex = isFlipped ? i : nSheets - i, 400);
  });
  book.classList.toggle('so-dir', flipped === 0);
  book.classList.toggle('so-esq', flipped === nSheets);
  const w = getComputedStyle(book).width, half = parseFloat(w) / 4;
  // livro fechado: centraliza capa (início) ou contracapa (fim)
  book.style.transform = flipped === 0 ? `translateX(${-half}px)` :
                         flipped === nSheets ? `translateX(${half}px)` : 'translateX(0)';
}
/* --- modo celular em pé: uma página por vez --- */
const mql = matchMedia('(max-width:600px)');
const singleEl = document.getElementById('single');
const pgs = pages.map((_, i) => { const f = face(i, 'front'); f.classList.add('pg'); singleEl.append(f); return f; });
let cur = 0;
function renderSingle(){
  pgs.forEach((f, i) => {
    const gone = i < cur;
    f.style.transform = gone ? 'rotateY(-100deg)' : 'none';
    if (gone) f.style.zIndex = 100 + i;
    else setTimeout(() => f.style.zIndex = pgs.length - i, 600);
  });
  document.getElementById('counter').textContent = (cur + 1) + ' / ' + pgs.length;
}
pgs.forEach((f, i) => f.style.zIndex = pgs.length - i);

function nextPage(){
  if (mql.matches){ if (cur < pgs.length - 1){ cur++; renderSingle(); } return; }
  if (flipped < nSheets){ flipped++; renderBook(); }
}
function prevPage(){
  if (mql.matches){ if (cur > 0){ cur--; renderSingle(); } return; }
  if (flipped > 0){ flipped--; renderBook(); }
}
document.getElementById('nextZone').onclick = nextPage;
document.getElementById('prevZone').onclick = prevPage;
addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') nextPage();
  if (e.key === 'ArrowLeft') prevPage();
});
let tx = null;
const stageEl = document.getElementById('stage');
stageEl.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, {passive:true});
stageEl.addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx; tx = null;
  if (Math.abs(dx) > 40){ dx < 0 ? nextPage() : prevPage(); }
});
addEventListener('resize', renderBook);
mql.addEventListener('change', () => { renderBook(); renderSingle(); });
sheets.forEach((s,i) => s.style.zIndex = nSheets - i);
renderBook();
renderSingle();

/* ================= PLAYER ================= */
const audio = document.getElementById('audio');
const $ = id => document.getElementById(id);
const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z"/></svg>',
  repeatOne: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2zm-4-2V9h-1l-2 1v1h1.5v4z"/></svg>'
};
let lista = CONFIG.faixas.slice(), idx = 0, shuffle = false, repeat = 0; // 0 off, 1 todas, 2 uma

$('cdImg') && ($('cdImg').src = CONFIG.etiqueta);
audio.volume = +$('vol').value;

function fmt(t){ if (!isFinite(t)) return '0:00'; const m = Math.floor(t/60), s = Math.floor(t%60); return m + ':' + String(s).padStart(2,'0'); }
function carregar(i, tocar){
  if (!lista.length) return;
  idx = (i + lista.length) % lista.length;
  audio.src = lista[idx].src;
  $('title').textContent = `${idx+1}. ${lista[idx].titulo}`;
  marcarAtual();
  if (tocar) audio.play().catch(()=>{});
}
function proxima(auto){
  if (!lista.length) return;
  if (auto && repeat === 2){ audio.currentTime = 0; audio.play(); return; }
  if (shuffle && lista.length > 1){
    let n; do { n = Math.floor(Math.random() * lista.length); } while (n === idx);
    return carregar(n, true);
  }
  if (auto && idx === lista.length - 1 && repeat === 0){ audio.pause(); carregar(0, false); return; }
  carregar(idx + 1, true);
}
function anterior(){
  if (audio.currentTime > 3) { audio.currentTime = 0; return; }
  carregar(idx - 1, true);
}

$('play').onclick = () => { if (!audio.src) carregar(idx, false); audio.paused ? audio.play().catch(()=>{}) : audio.pause(); };
$('next').onclick = () => proxima(false);
$('prev').onclick = anterior;
$('shuffle').onclick = e => { shuffle = !shuffle; e.currentTarget.classList.toggle('on', shuffle); };
$('repeat').onclick = e => {
  repeat = (repeat + 1) % 3;
  const b = e.currentTarget;
  b.classList.toggle('on', repeat > 0);
  b.innerHTML = repeat === 2 ? ICON.repeatOne : ICON.repeat;
  b.title = ['Repetir: desligado','Repetir: todas','Repetir: faixa'][repeat];
};
const fill = el => el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%');
$('vol').oninput = e => { audio.volume = +e.target.value; fill(e.target); };
fill($('vol')); fill($('seek'));
$('seek').oninput = e => { if (audio.duration) audio.currentTime = e.target.value / 100 * audio.duration; fill(e.target); };

audio.onplay  = () => { $('play').innerHTML = ICON.pause; $('cd').classList.add('playing'); $('playlist').classList.add('tocando'); };
audio.onpause = () => { $('play').innerHTML = ICON.play; $('cd').classList.remove('playing'); $('playlist').classList.remove('tocando'); };
audio.onended = () => proxima(true);
audio.ontimeupdate = () => {
  if (audio.duration) $('seek').value = audio.currentTime / audio.duration * 100;
  fill($('seek'));
  $('time').textContent = fmt(audio.currentTime) + ' / ' + fmt(audio.duration);
};
audio.onerror = () => { $('title').textContent = 'Arquivo não encontrado: ' + (lista[idx]?.src || ''); };

/* ================= PLAYLIST ================= */
$('plAlbum').textContent = document.title;
$('plCount').textContent = lista.length + (lista.length === 1 ? ' faixa' : ' faixas');
$('plList').innerHTML = lista.map((f, i) =>
  `<li><button class="pl-item" data-i="${i}"><span class="n">${i+1}</span><span class="t"></span><span class="eq"><i></i><i></i><i></i></span></button></li>`).join('');
[...$('plList').querySelectorAll('.t')].forEach((el, i) => el.textContent = lista[i].titulo);   // textContent: sem interpretar HTML
$('plList').onclick = e => {
  const b = e.target.closest('.pl-item'); if (!b) return;
  const i = +b.dataset.i;
  if (i === idx){ audio.paused ? audio.play().catch(()=>{}) : audio.pause(); }
  else carregar(i, true);
};
function marcarAtual(){
  const itens = document.querySelectorAll('#plList .pl-item');
  itens.forEach((el, i) => el.classList.toggle('atual', i === idx));
  if (document.body.classList.contains('pl-open')) itens[idx]?.scrollIntoView({block:'nearest'});
}
function abrirPlaylist(v){
  document.body.classList.toggle('pl-open', v);
  $('plBtn').setAttribute('aria-expanded', v);
  if (v) marcarAtual();
}
$('plBtn').onclick = () => abrirPlaylist(!document.body.classList.contains('pl-open'));
$('plClose').onclick = $('plBack').onclick = () => abrirPlaylist(false);
addEventListener('keydown', e => { if (e.key === 'Escape') abrirPlaylist(false); });

carregar(0, false);