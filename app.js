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
    const arrow=el('span',{className:'go',innerHTML:icon(g.parts?'play':'more')});
    const stat=el('span',{className:'tileRating'});setSummary(stat,g);
    tile.append(cover,stat,el('div',{className:'badges'},badges(g)),el('h3',{},[open]),arrow,fav);
    if(!g.parts)tile.append(el('span',{className:'introOnly',textContent:'작품 소개'}));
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
    $('random').title=visible.some(g=>g.parts)?'현재 목록에서 무작위로 한 작품 실행':'전체 게임 중 한 작품 실행';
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
  // The public bundle only knows how many parts each entry has.
  const endpoint='https://ikdgncfpbrigppibdnyd.supabase.co/rest/v1/rpc/eco_arcade_2026';
  const apiKey='sb_publishable_mLM9kDrxoyLHOK4_XlLxQA_atoppj-i';
  const tabKey='eco26:session';
  const access=$('access'), form=$('loginForm');
  const tickets=new Map(), picks=new Map(), pendingVotes=new Set();
  const startText=$('loginNote').textContent;
  let session='',expires=0,expiryTimer,loadingSession=false,loginRound=0,launchRound=0,waitingFor=null,loginBusy=false;
  let scores={},partUrls=[],loadingPlay=false,confirmed=false,screenButton=null;
  const validToken=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
  const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  const encode=s=>new TextEncoder().encode(s);
  async function credentials(id,pin){
    const ref=hex(await crypto.subtle.digest('SHA-256',encode('eco-arcade-2026/v1/student/'+id)));
    const key=await crypto.subtle.importKey('raw',encode(pin),'PBKDF2',false,['deriveBits']);
    const proof=hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encode('eco-arcade-2026/v1/pin/'+ref),iterations:600000},key,256));
    return {ref,proof};
  }
  async function rpc(op,data={}){
    const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),16000);
    try{
      const resp=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',apikey:apiKey},
        body:JSON.stringify({p:{op,...data}}),signal:controller.signal,referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',redirect:'error'});
      if(!resp.ok)throw Error('network');
      const out=await resp.json();
      if(!out||typeof out.ok!=='boolean')throw Error('response');
      return out;
    }finally{clearTimeout(timeout)}
  }
  function summary(g){
    const entry=scores[g.id];
    return entry?.n>0?Number(entry.avg).toFixed(1)+' ('+entry.n+'명)':'';
  }
  function setSummary(node,g){
    const item=summary(g);
    node.hidden=!item;
    node.textContent=item?'★ '+item:'';
    if(item)node.setAttribute('aria-label','평균 별점 '+item);
  }
  function refreshTotals(data){
    if(!data?.scores)return;
    scores=data.scores;
    for(const g of visible){
      const badge=$('tile-'+g.id)?.querySelector('.tileRating');
      if(badge)setSummary(badge,g);
    }
  }
  function accountLabel(){
    $('accountName').textContent=loadingSession?'확인 중':session?'로그아웃':'로그인';
    $('account').disabled=loadingSession;
    $('account').classList.toggle('signed',!!session);
    $('account').title=session?'이 기기에서 로그아웃':'학생 로그인';
  }
  function resetAccount(){
    clearTimeout(expiryTimer);session='';expires=0;tickets.clear();picks.clear();pendingVotes.clear();
    partUrls=[];loadingSession=false;
    try{sessionStorage.removeItem(tabKey)}catch{}
    Object.values(scores).forEach(s=>s.mine=null);
    accountLabel();
    if(current){stop();controls()}
  }
  function installSession(tok,result){
    if(!validToken(tok)||!(result.ttl>0))throw Error('session');
    session=tok;loadingSession=false;expires=Date.now()+result.ttl*1000;
    try{sessionStorage.setItem(tabKey,tok)}catch{}
    clearTimeout(expiryTimer);
    expiryTimer=setTimeout(expire,result.ttl*1000);
    refreshTotals(result);accountLabel();
  }
  function expire(){
    if(!session)return;
    resetAccount();
    if(current)message('로그인 시간이 끝났어요. 다시 로그인해 주세요.');
  }
  window.addEventListener('pageshow',()=>{if(session&&Date.now()>=expires)expire()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session&&Date.now()>=expires)expire()});
  async function restore(){
    let tok='';
    try{tok=sessionStorage.getItem(tabKey)}catch{}
    if(validToken(tok)){
      loadingSession=true;accountLabel();if(current)controls();
      try{
        const res=await rpc('restore',{token:tok});
        if(res.ok){installSession(tok,res);if(current)controls();return}
      }catch{}
      resetAccount();
    }
    try{const res=await rpc('scores');if(res.ok&&!session)refreshTotals(res)}catch{}
  }
  function setMode(again){
    confirmed=again;
    $('repeatGroup').hidden=$('editLogin').hidden=!again;
    $('schoolId').readOnly=$('secretPin').readOnly=again;
    $('repeatPin').value='';
    $('loginError').textContent='';
    $('accessTitle').textContent=again?'처음 로그인하나요?':'학생 로그인';
    $('loginNote').textContent=again?'지금 정한 비밀번호를 다시 입력하세요. 다음부터 이 학번은 같은 비밀번호로만 로그인할 수 있어요.':startText;
    $('loginSubmit').textContent=again?'비밀번호 설정하고 로그인':'로그인';
  }
  function showLogin(g=null){
    if(loadingSession||access.open)return;
    waitingFor=g?{game:g.id,part}:null;
    loginRound++;loginBusy=false;form.reset();setMode(false);$('repeatPin').readOnly=false;
    $('loginSubmit').disabled=false;$('editLogin').disabled=false;
    access.showModal();$('schoolId').focus({preventScroll:true});
  }
  access.addEventListener('close',()=>{
    if(access.open)return;
    loginRound++;form.reset();waitingFor=null;setMode(false);
  });
  $('editLogin').onclick=()=>{setMode(false);$('schoolId').focus()};
  for(const id of ['schoolId','secretPin','repeatPin']){
    const field=$(id);
    field.addEventListener('input',()=>{$('loginError').textContent=''});
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(loginBusy)return;
    const id=$('schoolId').value.trim(),pin=$('secretPin').value;
    function reject(msg,target){
      $('loginError').textContent=msg;const x=$(target);x.focus();x.select();
    }
    if(!/^10[1-5](?:0[1-9]|1[0-9]|2[0-5])$/.test(id))return reject('학번 다섯 자리를 확인하세요. 1반부터 5반까지 입력할 수 있어요.','schoolId');
    if(!/^[0-9]{4}$/.test(pin))return reject('비밀번호는 숫자 네 자리로 입력하세요.','secretPin');
    if(confirmed&&pin!==$('repeatPin').value)return reject('처음 입력한 비밀번호와 달라요. 다시 입력하세요.','repeatPin');
    const attempt=loginRound;
    loginBusy=true;$('loginSubmit').disabled=$('editLogin').disabled=true;
    $('loginError').textContent='';$('loginSubmit').textContent='확인 중…';
    $('schoolId').readOnly=$('secretPin').readOnly=$('repeatPin').readOnly=true;
    try{
      const pair=await credentials(id,pin);
      if(attempt!==loginRound||!access.open)return;
      const res=await rpc(confirmed?'join':'login',pair);
      if(attempt!==loginRound||!access.open){
        if(res.ok&&validToken(res.token))rpc('logout',{token:res.token}).catch(()=>{});
        return;
      }
      if(!res.ok){
        if(res.code==='confirm'){setMode(true);$('repeatPin').focus();return}
        setMode(false);$('secretPin').value='';
        reject(res.code==='locked'?'비밀번호를 여러 번 틀렸어요. 10분 뒤 다시 시도해 주세요.':'학번이나 비밀번호를 다시 확인해 주세요.','secretPin');
        return;
      }
      const requested=waitingFor;
      installSession(res.token,res);form.reset();access.close();
      if(current){
        controls();
        if(requested?.game===current.id){part=requested.part;launch()}
      }else $('account').focus({preventScroll:true});
    }catch{
      if(access.open&&loginRound===attempt)$('loginError').textContent='로그인 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.';
    }finally{
      if(attempt===loginRound){
        loginBusy=false;$('loginSubmit').disabled=$('editLogin').disabled=false;
        $('repeatPin').readOnly=false;$('schoolId').readOnly=$('secretPin').readOnly=confirmed;
        $('loginSubmit').textContent=confirmed?'비밀번호 설정하고 로그인':'로그인';
      }
    }
  });
  $('account').onclick=()=>{
    if(!session){showLogin();return}
    const token=session;resetAccount();
    rpc('logout',{token}).catch(()=>{});
    $('accountNote').textContent='로그아웃했어요.';
    setTimeout(()=>$('accountNote').textContent='',2500);
  };
  function ratingBox(g){
    const area=$('rating');
    area.replaceChildren();
    area.hidden=!g.parts;
    if(!g.parts)return;
    const entry=scores[g.id],mine=entry?.mine;
    const top=el('div',{className:'ratingTop'},[el('h3',{textContent:mine?'내 별점':'별점 남기기'})]);
    const aggregate=el('span',{className:'mean',textContent:summary(g)?'★ '+summary(g):'아직 별점이 없어요'});
    top.append(aggregate);area.append(top);
    if(mine){
      const my=el('div',{className:'rated'},[el('span',{textContent:'★'.repeat(mine)+'☆'.repeat(5-mine)}),el('strong',{textContent:mine+'점 · 참여 완료'})]);
      area.append(my);return;
    }
    if(!session||!tickets.has(g.id)){
      area.append(el('p',{textContent:'게임을 시작한 뒤 작품마다 한 번씩 별점을 줄 수 있어요.'}));return;
    }
    const busy=pendingVotes.has(g.id),row=el('div',{className:'starRow'}),group=el('div',{className:'starGroup'});
    group.setAttribute('role','group');group.setAttribute('aria-label','나의 별점 1점부터 5점까지');
    const save=action('등록',()=>saveVote(g),'sendVote');
    function paint(){
      const n=picks.get(g.id)||0;
      [...group.children].forEach((btn,i)=>{
        btn.classList.toggle('chosen',i<n);press(btn,i+1===n);btn.disabled=busy;
      });
      save.disabled=busy||!n;save.textContent=busy?'저장 중…':n?n+'점 등록':'등록';
    }
    for(let n=1;n<=5;n++){
      const btn=action('★',()=>{picks.set(g.id,n);paint()},'starButton');
      btn.title=n+'점';btn.setAttribute('aria-label',n+'점');group.append(btn);
    }
    paint();row.append(group,save);
    area.append(row,el('p',{textContent:g.parts>1?'1탄과 2탄을 합쳐 한 번만 등록할 수 있어요. 등록 후에는 바꿀 수 없어요.':'별점을 고르고 등록을 눌러 주세요. 한 번 등록하면 바꿀 수 없어요.'}));
  }
  async function saveVote(g){
    const token=session,ticket=tickets.get(g.id),stars=picks.get(g.id);
    if(!token||!ticket||!stars||current!==g||pendingVotes.has(g.id)||scores[g.id]?.mine)return;
    pendingVotes.add(g.id);ratingBox(g);
    try{
      const res=await rpc('vote',{token,game:g.id,ticket,stars});
      if(session!==token)return;
      if(!res.ok){
        if(res.code==='expired'){expire();return}
        throw Error('vote');
      }
      refreshTotals(res);picks.delete(g.id);
      if(current===g)message(res.recorded?'별점 '+stars+'점을 등록했어요.':'이미 별점을 등록한 작품이에요.');
    }catch{
      if(current===g&&token===session)message('저장 여부를 확인하지 못했어요. 다시 등록해도 중복되지 않아요.');
    }finally{
      if(session===token){pendingVotes.delete(g.id);if(current===g)ratingBox(g)}
    }
  }
  function closeWide(){
    const player=$('player');
    if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});
    detail.classList.remove('widePlay');
    $('wideExit')?.remove();
    screenButton=null;
  }
  async function widen(){
    const player=$('player');
    if(!inPlayer||screenButton)return;
    const close=action(icon('close')+' 축소',()=>{closeWide();player.querySelector('iframe')?.focus({preventScroll:true})},'wideExit');
    close.id='wideExit';player.append(close);screenButton=close;
    detail.classList.add('widePlay');
    if(player.requestFullscreen){
      try{await player.requestFullscreen()}catch{/* Use the viewport-sized dialog if native fullscreen is unavailable. */}
    }
    player.querySelector('iframe')?.focus({preventScroll:true});
  }
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&screenButton)closeWide()});
  function stop(){
    launchRound++;loadingPlay=false;partUrls=[];closeWide();
    $('player').replaceChildren();
    $('player').hidden=true;$('poster').hidden=false;inPlayer=false;
  }
  function mountGame(){
    const url=partUrls[part];
    if(!url)return;
    const id=new URL(url).pathname.split('/').pop();
    const frame=el('iframe',{title:current.title+' 실행 화면',allow:'fullscreen; gamepad; autoplay',referrerPolicy:'no-referrer',allowFullscreen:true});
    frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-forms');
    frame.src='https://arcade.makecode.com/---run?id='+encodeURIComponent(id);
    inPlayer=true;$('poster').hidden=true;$('player').hidden=false;
    $('player').replaceChildren(frame);
    controls();frame.focus({preventScroll:true});
    detail.querySelector('.detailScroll').scrollTop=0;
  }
  async function launch(){
    if(!current?.parts||loadingPlay||loadingSession)return;
    if(session&&Date.now()>=expires)expire();
    if(!session){showLogin(current);return}
    if(inPlayer&&partUrls[part]){mountGame();return}
    const game=current,token=session,req=++launchRound;
    loadingPlay=true;controls();
    try{
      const r=await rpc('play',{token,game:game.id});
      if(req!==launchRound||current!==game||session!==token)return;
      if(!r.ok&&r.code==='expired'){expire();showLogin(current);return}
      if(!r.ok||!validToken(r.ticket)||!Array.isArray(r.urls)||r.urls.length!==game.parts||
        !r.urls.every(s=>/^https:\/\/(?:arcade\.)?makecode\.com\/(?:S?\d{5}(?:-\d{5}){3}|_[a-zA-Z0-9]+)$/.test(s)))throw Error('play link');
      loadingPlay=false;partUrls=r.urls;tickets.set(game.id,r.ticket);
      refreshTotals(r);mountGame();
    }catch{
      if(req===launchRound&&current===game)message('게임을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 시도하세요.');
    }finally{
      if(req===launchRound&&loadingPlay){loadingPlay=false;controls()}
    }
  }
  function controls(){
    const g=current;
    if(!g)return;
    const buttons=$('buttons'),row=$('mediaBar');
    buttons.replaceChildren();row.replaceChildren();ratingBox(g);
    if(inPlayer){
      row.append(action('소개 이미지 보기',()=>{stop();controls();$('poster').focus({preventScroll:true})}));
      row.append(action(icon('zoom')+'전체 화면',widen));
    }else{
      row.append(el('span',{textContent:g.poster?'모둠 소개 이미지':'전시용 일러스트'}),action(icon('zoom')+'크게 보기',expand));
    }
    if(!g.parts){
      buttons.append(el('p',{textContent:'이 작품은 소개 이미지와 게임 방법을 감상할 수 있어요.'}));
      return;
    }
    if(g.parts>1){
      const tabs=el('div',{className:'partChoices'});
      for(let i=0;i<g.parts;i++){
        const b=action(i?'2탄 · 고급':'1탄 · 초급',()=>{
          if(part===i)return;
          part=i;
          if(inPlayer)launch();else{controls();$('buttons').querySelectorAll('.partChoices button')[part].focus({preventScroll:true})}
        });press(b,part===i);b.disabled=loadingPlay;tabs.append(b);
      }
      buttons.append(tabs);
    }
    if(!inPlayer){
      const start=action(icon('play')+(loadingPlay?'게임 불러오는 중…':loadingSession?'로그인 확인 중…':session?'게임 플레이':'로그인하고 플레이'),launch,'primary');
      start.disabled=loadingSession||loadingPlay;
      buttons.append(el('div',{className:'playRow'},[start]));
    }else{
      buttons.append(el('p',{textContent:'화면 아래의 방향키와 A·B 버튼을 누르세요. 전체 화면을 선택하면 더 크게 즐길 수 있어요.'}));
      buttons.append(el('a',{className:'direct',href:partUrls[part],target:'_blank',rel:'noopener noreferrer',innerHTML:'새 탭에서 게임 열기 '+icon('external')}));
    }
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
    controls();if(play&&g.parts)launch();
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
  detail.addEventListener('cancel',e=>{e.preventDefault();if(screenButton)closeWide();else closeGame()});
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
    let pool=visible.filter(g=>g.parts);
    if(!pool.length)pool=games.filter(g=>g.parts);
    visit(pool[Math.floor(Math.random()*pool.length)],true);
  };
  Art.hero($('land'));Art.lettering();render();sync();restore();
})();