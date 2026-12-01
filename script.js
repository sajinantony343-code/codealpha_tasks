const tiles=[...document.querySelectorAll('.tile')];
const filters=[...document.querySelectorAll('.filter')];
const count=document.querySelector('#count');
const box=document.querySelector('#lightbox');
const image=document.querySelector('#lightbox-img');
const title=document.querySelector('#lightbox-title');
const locationLabel=document.querySelector('#lightbox-location');
const number=document.querySelector('#lightbox-count');
let visible=tiles;
let current=0;
let previousFocus=null;

filters.forEach(button=>button.addEventListener('click',()=>{
  filters.forEach(item=>item.classList.toggle('active',item===button));
  const category=button.dataset.filter;
  visible=tiles.filter(tile=>category==='all'||tile.dataset.category===category);
  tiles.forEach(tile=>tile.hidden=!visible.includes(tile));
  count.textContent=`${String(visible.length).padStart(2,'0')} FRAMES`;
}));

function show(index){
  current=(index+visible.length)%visible.length;
  const tile=visible[current];
  image.src=tile.querySelector('img').src;
  image.alt=tile.querySelector('img').alt;
  title.textContent=tile.dataset.title;
  locationLabel.textContent=tile.dataset.location;
  number.textContent=`${String(current+1).padStart(2,'0')} / ${String(visible.length).padStart(2,'0')}`;
}
function open(tile){previousFocus=tile;show(visible.indexOf(tile));box.classList.add('open');box.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';box.querySelector('.close').focus();}
function close(){box.classList.remove('open');box.setAttribute('aria-hidden','true');document.body.style.overflow='';previousFocus?.focus();}
tiles.forEach(tile=>tile.addEventListener('click',()=>open(tile)));
box.querySelector('.close').addEventListener('click',close);
box.querySelector('.prev').addEventListener('click',()=>show(current-1));
box.querySelector('.next').addEventListener('click',()=>show(current+1));
box.addEventListener('click',event=>{if(event.target===box)close();});
document.addEventListener('keydown',event=>{
  if(!box.classList.contains('open'))return;
  if(event.key==='Escape')close();
  if(event.key==='ArrowLeft')show(current-1);
  if(event.key==='ArrowRight')show(current+1);
});
