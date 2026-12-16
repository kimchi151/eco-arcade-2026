'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const label=g=>g.id[0]+'반 '+g.id[1]+'모둠';
  const cache=new Map();
  const savedKey='eco-arcade-2026:saved';
  let selected='0',savedOnly=false,visible=[],current=null,part=0,inPlayer=false;
  let favorites=new Set(),opener=null,prevFocus,toast;
  try {
    const data=JSON.parse(localStorage.getItem(savedKey)||'[]');
    favorites=new Set(games.filter(g=>data.includes(g.id)).map(g=>g.id));
  } catch {}
  function el(tag,props={},children=[]){
    const n=document.createElement(tag);
    Object.assign(n,props);
    n.append(...children);
    return n;
  }
  function action(text,handler,css=''){
    const b=el('button',{className:css,type:'button',onclick:handler});
    b.innerHTML=text;
    return b;
  }
  const press=(node,val)=>node.setAttribute('aria-pressed',String(val));
  function imageFor(g,large=false){
    if(!g.poster&&!cache.has(g.id))cache.set(g.id,Art.illustration(g.id));
    const im=el('img',{alt:large?g.title+(g.poster?' 모둠 소개 이미지':' 전시용 일러스트'):'',decoding:'async',
      loading:large?'eager':'lazy',className:g.poster?'':'pixel'});
    im.src=g.poster||cache.get(g.id);
    if(!large)im.style.objectPosition='center '+(g.focus||50)+'%';
    return im;
  }
  function badges(g){return [el('strong',{textContent:label(g)}),el('span',{textContent:g.genre})]}
  function setHeart(node,g){
    press(node,favorites.has(g.id));
    node.title=favorites.has(g.id)?'찜 해제':'찜하기';
    node.setAttribute('aria-label',g.title+' '+node.title);
  }
  function toggle(g,node){
    if(favorites.has(g.id))favorites.delete(g.id);else favorites.add(g.id);
    try{localStorage.setItem(savedKey,JSON.stringify([...favorites]))}catch{}
    if(node)setHeart(node,g);
    if(current)setHeart($('like'),current);
    $('saveCount').textContent=favorites.size;
    if(savedOnly){
      if(!current){
        const index=visible.indexOf(g);render();
        const target=$('grid').children[Math.min(index,visible.length-1)];
        (target?.querySelector('.fav')||$('reset')).focus({preventScroll:true});
      }else render();
    }
    if(current)detailNav();
  }
  function tile(g){
    const tile=el('article',{className:'tile',id:'tile-'+g.id});
    const cover=el('div',{className:'cover'},[imageFor(g)]);
    const open=el('button',{type:'button',textContent:g.title,onclick:()=>visit(g)});
    open.setAttribute('aria-label',label(g)+' '+g.title+' 작품 보기');
    const fav=action(icon('heart'),()=>toggle(g,fav),'icon fav');
    setHeart(fav,g);
    const arrow=el('span',{className:'go',innerHTML:icon(g.links.length?'play':'more')});
    tile.append(cover,el('div',{className:'badges'},badges(g)),el('h3',{},[open]),arrow,fav);
    if(!g.links.length)tile.append(el('span',{className:'introOnly',textContent:'작품 소개'}));
    return tile;
  }
  function render(){
    const q=$('query').value.trim().toLowerCase().normalize('NFC').replace(/(\d)\s*(반|모둠)/g,'$1$2');
    const tokens=q.split(/\s+/);
    visible=games.filter(g=>{
      if(selected!=='0'&&g.id[0]!==selected||savedOnly&&!favorites.has(g.id))return false;
      const term=[g.title,g.genre,label(g),label(g).replace(' ',''),g.id.split('').join('-'),g.hook,...g.steps].join(' ').toLowerCase().normalize('NFC');
      return tokens.every(t=>term.includes(t));
    });
    $('grid').replaceChildren(...visible.map(tile));
    $('galleryTitle').textContent=savedOnly?'찜한 게임':'게임 모아보기';
    $('saveCount').textContent=favorites.size;
    $('amount').textContent=visible.length;
    $('amount').setAttribute('aria-label',visible.length+'개 작품');
    press($('saved'),savedOnly);
    Array.from($('classes').children).forEach((btn,i)=>press(btn,String(i)===selected));
    $('empty').hidden=visible.length!==0;
    const none=savedOnly&&!favorites.size;
    $('empty').querySelector('h3').textContent=none?'아직 찜한 게임이 없어요':'조건에 맞는 게임이 없어요';
    $('empty').querySelector('p').textContent=none?'마음에 드는 게임의 하트를 눌러 보세요.':'다른 검색어나 반을 선택해 보세요.';
    $('random').title=visible.some(g=>g.links.length)?'현재 목록에서 무작위로 한 작품 실행':'전체 게임 중 한 작품 실행';
  }
  const detail=$('detail');
  function detailNav(){
    const index=visible.indexOf(current);
    $('number').textContent=index<0?'':(index+1)+' / '+visible.length;
    $('prev').disabled=$('next').disabled=visible.length===0||visible.length===1&&index===0;
  }
  function go(delta){
    if(!current||!visible.length)return;
    const pos=visible.indexOf(current);
    const i=pos<0?(delta>0?0:visible.length-1):(pos+delta+visible.length)%visible.length;
    visit(visible[i]);
  }
  function message(text){
    clearTimeout(toast);$('notice').textContent=text;
    toast=setTimeout(()=>$('notice').textContent='',2800);
  }
  function stop(){
    $('player').replaceChildren();
    $('player').hidden=true;$('poster').hidden=false;inPlayer=false;
  }
  function launch(){
    const url=current.links[part];
    if(!url)return;
    const id=new URL(url).pathname.split('/').pop();
    if(!/^(?:S?\d{5}(?:-\d{5}){3}|_[a-z0-9]+)$/i.test(id))return;
    const frame=el('iframe',{title:current.title+' 실행 화면',allow:'fullscreen; gamepad; autoplay',referrerPolicy:'no-referrer',allowFullscreen:true});
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-forms');
    frame.src='https://arcade.makecode.com/---run?id='+encodeURIComponent(id);
    inPlayer=true;$('poster').hidden=true;$('player').hidden=false;
    $('player').replaceChildren(frame);
    controls();frame.focus({preventScroll:true});
    detail.querySelector('.detailScroll').scrollTop=0;
  }
  function controls(){
    const g=current;
    const buttons=$('buttons'),row=$('mediaBar');
    buttons.replaceChildren();row.replaceChildren();
    if(inPlayer){
      row.append(action('소개 이미지 보기',()=>{stop();controls();$('poster').focus({preventScroll:true})}));
      if($('player').requestFullscreen)row.append(action(icon('zoom')+'전체 화면',async()=>{
        try{await $('player').requestFullscreen()}catch{message('새 탭에서 게임을 크게 볼 수 있어요.')}
      }));
    }else{
      row.append(el('span',{textContent:g.poster?'모둠 소개 이미지':'전시용 일러스트'}),action(icon('zoom')+'크게 보기',expand));
    }
    if(!g.links.length){
      buttons.append(el('p',{textContent:'이 작품은 소개 이미지와 게임 방법을 감상할 수 있어요.'}));
      return;
    }
    if(g.links.length>1){
      const tabs=el('div',{className:'partChoices'});
      g.links.forEach((_,i)=>{
        const b=action(i?'2탄 · 고급':'1탄 · 초급',()=>{
          if(part===i)return;
          part=i;
          if(inPlayer)launch();else{controls();$('buttons').querySelectorAll('.partChoices button')[part].focus({preventScroll:true})}
        });press(b,part===i);tabs.append(b);
      });buttons.append(tabs);
    }
    if(!inPlayer)buttons.append(el('div',{className:'playRow'},[action(icon('play')+'게임 플레이',launch,'primary')]));
    else buttons.append(el('p',{textContent:'게임 화면을 누른 뒤 방향키나 화면 속 버튼으로 조작하세요. 로딩이 길어지면 새 탭에서 열어 보세요.'}));
    buttons.append(el('a',{className:'direct',href:g.links[part],target:'_blank',rel:'noopener noreferrer',innerHTML:'새 탭에서 게임 열기 '+icon('external')}));
  }
  function expand(){
    $('largeArt').replaceChildren(imageFor(current,true));
    $('enlarge').showModal();
  }
  function openGame(g,play){
    stop();part=0;current=g;$('notice').textContent='';
    if(!detail.open){prevFocus=document.activeElement;opener=g.id}
    $('identity').replaceChildren(...badges(g));$('gameTitle').textContent=g.title;
    $('intro').textContent=g.hook;$('rules').replaceChildren(...g.steps.map(s=>el('li',{textContent:s})));
    $('poster').replaceChildren(imageFor(g,true),el('span',{innerHTML:icon('zoom')}));
    setHeart($('like'),g);detailNav();
    if(!detail.open)detail.showModal();
    if(play&&g.links.length)launch();else controls();
    detail.querySelector('.detailScroll').scrollTop=0;
    document.title=g.title+' | 에코 아케이드';
  }
  const baseTitle=document.title;
  function visit(g,play=false){
    const url='#game-'+g.id;
    if(location.hash!==url) {
      try{history[detail.open?'replaceState':'pushState']({eco:true},'',url)}catch{location.hash=url}
    }
    openGame(g,play);
  }
  function sync(){
    const g=games.find(x=>location.hash==='#game-'+x.id);
    if(g){if(g!==current)openGame(g,false)}
    else if(detail.open)detail.close();
  }
  function closeGame(){
    if(history.state?.eco)history.back();
    else{
      try{history.replaceState(null,'',location.pathname+location.search)}catch{location.hash=''}
      detail.close();
    }
  }
  detail.addEventListener('cancel',e=>{e.preventDefault();closeGame()});
  detail.addEventListener('close',()=>{
    if(detail.open)return;
    stop();current=null;document.title=baseTitle;
    if($('enlarge').open)$('enlarge').close();
    if(prevFocus?.isConnected&&prevFocus!==document.body)prevFocus.focus({preventScroll:true});
    else ($('tile-'+opener)?.querySelector('h3 button')||$('gallery')).focus({preventScroll:true});
  });
  window.addEventListener('hashchange',sync);
  window.addEventListener('popstate',sync);
  $('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
  $('poster').onclick=expand;
  $('like').onclick=()=>toggle(current,$('tile-'+current.id)?.querySelector('.fav'));
  $('copy').onclick=async()=>{
    const canonical=location.protocol==='file:'?'https://kimchi151.github.io/eco-arcade-2026/'+location.hash:location.href;
    if(location.protocol==='file:'){message('웹에 게시한 뒤 작품 링크를 공유할 수 있어요.');return}
    try{await navigator.clipboard.writeText(canonical);message('작품 링크를 복사했어요.')}
    catch{window.prompt('작품 주소를 복사하세요.',canonical)}
  };
  document.querySelectorAll('dialog').forEach(d=>{
    const close=()=>d===detail?closeGame():d.close();
    d.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=close);
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const rect=d.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close();
    });
  });
  $('aboutOpen').onclick=()=>$('about').showModal();
  $('saved').onclick=()=>{
    savedOnly=!savedOnly;selected='0';$('query').value='';render();
    $('gallery').scrollIntoView({block:'start'});
  };
  $('reset').onclick=()=>{
    selected='0';savedOnly=false;$('query').value='';render();
    $('classes').firstChild.focus({preventScroll:true});
  };
  $('query').addEventListener('input',render);
  for(let i=0;i<=5;i++){
    const b=action(i?i+'반':'전체',()=>{selected=String(i);render()});
    $('classes').append(b);
  }
  $('random').onclick=()=>{
    let pool=visible.filter(g=>g.links.length);
    if(!pool.length)pool=games.filter(g=>g.links.length);
    visit(pool[Math.floor(Math.random()*pool.length)],true);
  };
  Art.hero($('land'));Art.lettering();render();sync();
})();
