// 各場面の切り替え、拡大、動画、印刷。routes.js の後に読み込んでください。
const photos = Object.fromEntries(Object.entries(D.steps).map(([id, step]) => [id, step.photo]));
const $=q=>document.querySelector(q);
const buttonArray=Array.from(document.querySelectorAll('[data-route]'));
const modal=$('#viewer'),film=$('#film');
const startPhoto=()=>'<img src="'+$('.brand img').src+'" alt="">';
const label={A:'2階の渡り廊下を通る',B:'1階の渡り廊下を通る'};
const lift={A:'エレベーターを使う場合はBのルートへ。',B:'エレベーターは奥の階段の手前にあります。'};
const n2=n=>String(n).padStart(2,'0');
const img=id=>'<img width="1280" height="720" src="'+photos[id]+'" alt="'+D.steps[id].alt+'" draggable="false">';
const showPhoto=id=>img(id)+routeArrow(D.steps[id]);
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
let r='A',index=0;
const makeStops=()=>{
  $('.stops').innerHTML=D.routes[r].map((id,i)=>{
    const s=D.steps[id];
    return '<button type="button" class="stop" data-i="'+i+'" aria-label="'+(i+1)+'番、'+s.floor+' '+s.place+'"><span class="number">'+n2(i+1)+'</span><img alt="" src="'+photos[id]+'"><strong>'+s.place+'</strong><small>'+s.floor+'</small></button>'
  }).join('');
  $('.stops').querySelectorAll('button').forEach(el=>el.onclick=()=>{select(r,+el.dataset.i); reveal(true)});
};
function select(route,num) {
  const change=r!==route||!$('.stop');
  r=route; index=Math.max(0,Math.min(7,num));
  const list=D.routes[r],id=list[index],s=D.steps[id];
  document.body.className=r;
  buttonArray.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.route===r)));
  if(change)makeStops();
  $('#routeName').textContent=r+'　'+D.names[r];
  $('#duration').textContent=D.duration[r]+'秒';
  $('#scene').innerHTML=showPhoto(id);
  $('.tag .floor').textContent=s.floor;
  $('.where').textContent=s.place;
  $('#stepTitle').textContent=s.title;
  $('.index').innerHTML='<b>'+n2(index+1)+'</b> / 08';
  $('#instruction').textContent=s.text;
  $('#map').innerHTML=diagram(r,index);
  $('.previous').disabled=index===0;
  $('.next').innerHTML=index===7?'最初に戻る'+icon('reload'):'次へ'+icon('next');
  $('.stops').querySelectorAll('.stop').forEach((el,i)=>{if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')});
  let link=r==='A'?'手前を通り過ぎたら、奥の階段へ':'手前の階段からの道順を見る';
  if(index>=6)link='もう一方の道順を見る';
  else if(r==='A'&&index>1)link='奥の階段からの道順を見る';
  $('#alternative span').textContent=link;
}
function reveal(focus) {
  const el=$('.article'),box=el.getBoundingClientRect();
  if(box.top<0||box.bottom>window.innerHeight)el.scrollIntoView({block:'start',behavior:'instant'});
  if(focus) $('.next').focus({preventScroll:true});
}
function advance(dir){
  select(r,index===7&&dir===1?0:index+dir);
  reveal(false);
}
buttonArray.forEach(b=>b.onclick=()=>{
  if(b.dataset.route===r)return;
  select(b.dataset.route,index===0?0:index>=6?index:1)
});
$('.previous').onclick=()=>advance(-1);
$('.next').onclick=()=>advance(1);
$('#alternative').onclick=()=>{select(r==='A'?'B':'A',1);reveal(true)};
$('#shortcut').onclick=()=>{$('.directions').scrollIntoView({block:'start'});$('.stops [aria-current]').focus({preventScroll:true})};
document.addEventListener('keydown',event=>{
  if(modal.open||event.altKey||event.metaKey||event.ctrlKey)return;
  if(event.key==='ArrowRight'&&index<7)advance(1);
  if(event.key==='ArrowLeft'&&index>0)advance(-1);
});
let touch;
$('#stage').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
$('#stage').addEventListener('touchend',e=>{
  if(!touch)return;
  const end=e.changedTouches[0],dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5) {
    if(dx<0&&index<7)advance(1);
    if(dx>0&&index>0)advance(-1);
  }
  touch=null;
},{passive:true});
$('.zoom').onclick=()=>{
  const id=D.routes[r][index],s=D.steps[id];
  $('#viewTitle').textContent=s.floor+'　'+s.title;
  $('#full').innerHTML='<div class="photo">'+showPhoto(id)+'</div>';
  $('#video-error').hidden=true;
  film.hidden=true;$('#full').hidden=false;
  modal.showModal();
};
// スマホの再生コントロールで映像下部の字幕が隠れても、上で案内を読めます。
const compact = matchMedia('(max-width: 640px)');
function updateVideoTitle(){
  if (!modal.open || film.hidden || !film.dataset.r) return;
  const route = film.dataset.r;
  const starts = D.cueStarts[route];
  let current = 0;
  while (current + 1 < starts.length && starts[current + 1] <= film.currentTime) current++;
  const step = D.steps[D.routes[route][current]];
  const title = compact.matches
    ? route + n2(current+1) + '　' + step.title
    : route + '　' + D.names[route] + 'からの道順（' + D.duration[route] + '秒）';
  if ($('#viewTitle').textContent !== title) $('#viewTitle').textContent=title;
}
for(const event of ['seeking','seeked','timeupdate']) film.addEventListener(event,updateVideoTitle);
window.addEventListener('resize',updateVideoTitle);
$('.movie').onclick=()=>{
  $('#viewTitle').textContent=r+'　'+D.names[r]+'からの道順（'+D.duration[r]+'秒）';
  $('#full').hidden=true;film.hidden=false;
  $('#video-error').hidden=!film.error;
  film.setAttribute('aria-label',D.names[r]+'からの道順。字幕付き、音声なし');
  if(film.dataset.r!==r) {
    // 再生を選んだときだけ、選択中の動画を取得します。
    $('#video-error').hidden=true;
    $('#mp4').href=D.videos[r];
    film.src=D.videos[r];
    film.dataset.r=r;
  }
  modal.showModal();
  film.currentTime=0;
  updateVideoTitle();
  film.play().catch(()=>{});
};
film.addEventListener('error',()=>{ if (!film.hidden) $('#video-error').hidden=false; });
$('#close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{film.pause()});
modal.addEventListener('click',ev=>{if(ev.target===modal){const box=modal.getBoundingClientRect();if(ev.clientX<box.left||ev.clientX>box.right||ev.clientY<box.top||ev.clientY>box.bottom)modal.close()}});
function printPage(route){
  const grid=D.routes[route].map((id,i)=>{
    const s=D.steps[id];
    return '<section class="print-stop"><div class="photo">'+showPhoto(id)+'<span class="pfloor">'+s.floor+'</span></div><div class="pcap"><b>'+n2(i+1)+'</b><div><h3>'+s.title+'</h3><p>'+s.short+'</p></div></div></section>'
  }).join('');
  return '<article class="sheet '+route+'"><div class="sheethead"><div><div class="printbrand">'+startPhoto()+' PRISM-HU　サイエンスカフェ</div><h2>サイエンスカフェへの行き方</h2><p>医学部正面玄関　→　中研究棟 2F　｜　徒歩約2分</p></div>'+diagram(route,null)+'</div><div class="printstrap"><b>'+route+'　'+D.names[route]+'</b><span>'+label[route]+'</span></div><div class="printgrid">'+grid+'</div><footer><span>学外の方は、受付で来訪者受付簿にご記入ください。'+lift[route]+'</span><b>PRISM-HU　SCIENCE CAFÉ</b></footer></article>';
}
$('#print-pages').innerHTML=printPage('A')+printPage('B');
$('.print').onclick=()=>window.print();
function selectFromURL(){
  const initial=location.hash.match(/^#([AB])(?:-([1-8]))?$/i)
  select(initial?initial[1].toUpperCase():'A',initial&&initial[2]?Number(initial[2])-1:0);

}
selectFromURL();
window.addEventListener('hashchange',selectFromURL);
