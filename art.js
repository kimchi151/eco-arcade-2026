/* All pixel scenery, lettering and exhibition illustrations are drawn locally. */
const Art = (() => {
  const ink = '#201942', gold='#ffcf39', green='#91ee47';
  function painter(cv,w,h,seed=453) {
    cv.width=w; cv.height=h;
    const c=cv.getContext('2d');
    c.imageSmoothingEnabled=false;
    const r=(x,y,a,b,color)=>{ c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b)); };
    function box(x,y,w,h,corner,color) {
      for (let i=0;i<h;i++){
        const t=Math.max(0,corner-Math.min(i,h-i-1));
        r(x+t,y+i,w-2*t,1,color);
      }
    }
    function disc(x,y,w,h,color){
      for(let i=-h;i<=h;i++){
        const t=Math.round(w*Math.sqrt(1-(i/(h+.3))**2));
        r(x-t,y+i,t*2+1,1,color);
      }
    }
    const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
    function sprite(x,y,lines,pal,size=1,flip=false){
      lines.forEach((row,j)=>[...row].forEach((ch,i)=>{
        if(pal[ch])r(x+(flip?row.length-1-i:i)*size,y+j*size,size,size,pal[ch]);
      }));
    }
    function grad(colors,y=0,height=h,n=height) {
      const b=c.createLinearGradient(0,y,0,y+height);
      colors.forEach((a,i)=>b.addColorStop(i/(colors.length-1),a));
      if(n===height)r(0,y,w,height,b);
      else {
        const rgb=colors.map(z=>z.slice(1).match(/../g).map(k=>parseInt(k,16)));
        for(let i=0;i<n;i++){
          const t=i*(colors.length-1)/n,j=Math.floor(t);
          const fill='rgb('+rgb[j].map((a,k)=>Math.round(a+(rgb[j+1][k]-a)*(t-j))).join(',')+')';
          r(0,y+i*height/n,w,Math.ceil(height/n)+1,fill);
        }
      }
    }
    function star(x,y,sz=2,col='#fff1a5'){
      r(x-sz,y,sz*2+1,1,col);r(x,y-sz,1,2*sz+1,col);
      if(sz>2)r(x-1,y-1,3,3,col);
      r(x,y,1,1,'#fff');
    }
    function cloud(x,y,width,base,mid,light) {
      const p=Math.max(1,Math.round(width/40));
      const band=(off,col)=>{
        for(const [a,b,len] of [[0,0,41],[4,-2,33],[6,-4,10],[10,-6,5],[13,-8,16],[15,-11,12],[18,-13,6],[27,-5,6],[30,-3,6]]){
          r(x+a*p,y+(b+off)*p,len*p,(-b+1)*p,col);
        }
      };
      band(-1,light);band(0,mid);band(2,base);
      r(x-4*p,y+3*p,38*p,p,base);r(x+7*p,y-2*p,8*p,p,base);r(x+16*p,y-6*p,8*p,p,base);
      r(x+28*p,y+5*p,9*p,p,mid);
    }
    function hill(base,amp,speed,fill,high,extra=0){
      for(let x=0;x<w;x+=2) {
        const y=base+Math.round(amp*(.55*Math.sin(x/speed+extra)+.28*Math.sin(x/(speed*.43))+.18*Math.cos(x/4.7)));
        r(x,y,2,h-y,fill);
        if(high)r(x,y,2,2+rnd(3),high);
      }
    }
    function turf(x,y,len,depth,icy=false){
      const a=icy?['#f8ffff','#b6f5ff','#589cd7','#4769bb','#454587','#2e2969']:['#dafa70','#8ee447','#43b94e','#247254','#794458','#442952'];
      box(x,y,len,depth,4,ink);box(x+1,y+2,len-2,depth-4,3,a[5]);
      for(let i=0;i<len/4;i++){
        const X=x+2+rnd(len-7),Y=y+6+rnd(depth-11);
        r(X,Y,3,3,rnd(3)?a[4]:ink);r(X-1,Y+1,1,1,a[4]);
      }
      for(let i=1;i<len-3;i+=3){
        const Y=y+rnd(4);
        r(x+i,y+3,3,Y-y+5,a[3]);r(x+i,y+2,3,Y-y+4,a[2]);r(x+i,y+1,3,Y-y+2,a[1]);
        if(!rnd(4))r(x+i,y-1,1,2,a[1]);
      }
      r(x+2,y,len-4,1,a[0]);r(x+2,y+1,len-4,1,a[1]);
      for(let i=0;i<len/3;i++)r(x+1+rnd(len-4),y+1+rnd(3),2,1,a[rnd(3)]);
    }
    function coin(x,y,s=1){
      sprite(x,y,['...kkkk...','..kyyyyk..','.kywwyyok.','kywyaayoak','kywyogyook','kyyyogyook','kyyyogyook','koyyogyook','koyyogyook','koyyaayook','.koyyyyok.','..koooak..','...kkkk...'],{k:'#662d43',y:'#ffe73d',o:'#ff9a20',w:'#fffbd4',a:'#ffa918',g:'#c65c20'},s);
    }
    function flower(x,y,petal='#fff4d1'){
      r(x,y-4,1,5,'#2e734c');r(x-2,y-2,2,1,'#58bb36');r(x+1,y-1,2,1,'#7cdc37');
      r(x-2,y-5,5,1,petal);r(x,y-7,1,5,petal);r(x-1,y-6,3,3,petal);r(x,y-5,1,1,'#ff9617');
    }
    function tree(x,y,u=1,ice=false) {
      const col=ice?['#342b6e','#5066ad','#97c4d8','#def5ff']:['#233166','#155873','#219581','#5cc572'];
      r(x-u,y-10*u,2*u,10*u,'#322552');
      for(const [a,b,d] of [[0,-15,5],[-3,-11,5],[4,-10,4],[0,-9,5]]){
        const X=x+a*u,Y=y+b*u;
        disc(X,Y,d*u,d*u,col[0]);disc(X,Y-u,(d-1)*u,(d-1)*u,col[1]);disc(X,Y-2*u,(d-2)*u,(d-2)*u,col[2]);
        r(X-2*u,Y-(d-1)*u,3*u,u,col[3]);
      }
    }
    function bot(x,y,s=1){
      const pal={k:'#211941',b:'#5c65ba',p:'#a9bcff',m:'#79efd6',g:'#239371',l:'#68db48',y:'#cbff5a',w:'#f9ffff',c:'#42fff7',d:'#25578b',q:'#ff7895',a:'#feab46'};
      function sp(u,v,rows,flip=false){sprite(x+s*u,y+s*v,rows,pal,s,flip)}
      // Two leaves, stalk and antenna
      sp(9,0,['.............kkkkkk.','..kkkkkk...kkyyyylyk','.kyyyyyykkkyllylllyk','kyylllllykyllylllgk.','kylllllllgkllggggk..','.kgggllllgkgggkkk...','..kkkgggggkgkk......','.....kkkkklk........','.........kgk........']);
      // Feet behind the body and the waving arms
      sp(6,28,['..kkkkk...','.kwwwwpkk.','kwwwwpppbk','kwwppppbbk','kbppbbbkk.','kbbbbkk...','.kkkk.....']);
      sp(21,27,['..kkkkk...','.kppwwwkk.','kbppwwwwwk','kbbpppwwwk','.kkbbbppbk','...kkbbbbk','.....kkkk.']);
      sp(0,17,['...kkk....','.kkwwpk...','kwwwwwpk..','kwwwwppkk.','kppppbbbdk','.kbbbkdddk','..kkkddddk','.....kkkk.']);
      sp(28,17,['....kkk...','...kwwpkk.','..kwwwwwpk','.kkppwwwpk','kdbbppppbk','kdddkbbbk.','kddddkkk..','.kkkk.....']);
      sp(11,23,['..kkkkkkkkkkkk..','.kppppppppppppk.','kwwwpddddddpwwwk','kwwwpmccccmpwwpk','kwwwwpmmmmpwwppk','kppwwwppppwwppbk','.kbpppppppppbbk.','..kkbbbbbbbbkk..','....kkkkkkkk....']);
      // Helmet
      const bx=(a,b,w,h,t,col)=>box(x+a*s,y+b*s,w*s,h*s,t*s,pal[col]);
      bx(3,13,32,10,2,'k');bx(4,14,30,8,2,'b');bx(4,15,30,4,1,'m');
      bx(6,8,26,18,4,'k');bx(7,9,24,16,3,'b');bx(7,9,24,15,3,'p');bx(7,9,23,13,3,'w');
      bx(8,12,21,12,3,'p');bx(8,12,21,11,3,'k');bx(9,13,19,9,2,'d');bx(9,14,19,8,2,'k');
      bx(12,15,3,5,1,'d');bx(13,15,2,4,0,'c');bx(22,15,3,5,1,'d');bx(22,15,2,4,0,'c');
      bx(11,19,2,1,0,'q');bx(24,19,2,1,0,'q');sp(17,18,['c..c','.cc.']);
      bx(10,14,2,1,0,'p');bx(30,14,1,6,0,'p');bx(11,10,8,1,0,'w');
    }
    return {c,r,rnd,w,h,box,disc,sprite,star,grad,cloud,hill,coin,tree,turf,flower,bot};
  }
  function hero(canvas){
    const {c,r,rnd,disc,box,cloud,hill,tree,flower,star,bot,grad,turf,coin}=painter(canvas,480,132);
    grad(['#2f226f','#5732ac','#9251d1','#ed81b6','#ffbd93','#814b9e'],0,120,40);
    for(let i=0;i<172;i++){
      const x=rnd(480),y=rnd(85);
      r(x,y,1,1,['#bf86ff','#9576ec','#ffddfe','#fff7bf'][rnd(4)]);
    }
    for(const [x,y,sz] of [[43,23,2],[147,14,2],[192,48,2],[219,25,2],[241,64,3],[269,18,1],[294,32,2],[325,20,3],[438,28,2],[404,15,1],[465,8,1],[422,48,3],[228,91,1],[375,7,1]])star(x,y,sz);
    for(const [x,y,l] of [[248,12,18],[452,14,12],[315,6,8]]){
      for(let i=0;i<l;i++)r(x-i*2,y+i,3,1,i<2?'#ffefc0':i<7?'#ffb6ec':'#b480ee');
      star(x,y,1);
    }
    // Layered clouds, sun and distant mountain ranges
    disc(304,85,33,33,'#ffa994');disc(304,85,28,28,'#ffdaa0');disc(304,85,24,24,'#fff1b0');
    for(let i=0;i<6;i++)r(279,84+i*4,50,i/2+1,'#ffb798');
    for(const [x,y,len] of [[135,68,62],[207,53,42],[250,82,73],[292,71,37],[381,72,63],[420,66,105],[462,38,40]])cloud(x,y,len,'#b361c5','#ee87ca','#ffb8d6');
    for(let i=0;i<24;i++)r(185+rnd(296),63+rnd(30),3+rnd(14),1,'#ffbfce');
    hill(90,12,12,'#8d57b0','#bb6ab1',2);
    hill(100,10,15,'#644598','#8352ac');
    for(let i=0;i<79;i++){
      const x=130+rnd(355),y=83+rnd(33)+Math.round(5*Math.cos(x/25));
      const w=4+rnd(8);
      r(x,y,w,124-y,'#473789');r(x+1,y-2,w-3,3,'#473789');
      if(!rnd(3))r(x+2,y-6,1,5,'#473789');
      for(let m=2;m<w-1;m+=3)for(let j=2;j<19;j+=4)if(!rnd(3))r(x+m,y+j,1,2,rnd(3)?'#cc83be':'#ffd889');
    }
    hill(114,8,14,'#2e2a6c','#3d307a');
    for(let i=0;i<85;i++){
      const x=130+rnd(350),y=113+rnd(17),z=3+rnd(7);
      disc(x,y,z,z,'#30246c');disc(x,y+2,z,z,'#20205c');
    }
    // Suspended platforms and vegetation
    function ledge(x,y,width,dep) {
      for(let j=0;j<width/8-1;j++){
        const ht=8+rnd(dep);
        box(x+4+j*8,y+5,9,ht,2,ink);box(x+5+j*8,y+5,6,ht-2,2,'#4d305e');
      }
      turf(x,y,width,14);
    }
    ledge(219,97,52,11);tree(232,97);flower(259,96,'#ffc24a');flower(251,96);
    ledge(435,82,58,12);tree(465,82,2);tree(447,82);flower(456,81);
    for(const [x,y] of [[268,67],[284,51],[304,41]])coin(x,y);
    star(266,67);star(316,41);star(298,65,1);
    for(const [x,y] of [[430,98],[435,96],[330,104],[409,103],[313,103],[473,115],[464,110],[454,116]]) {
      disc(x,y,9,7,'#273467');disc(x,y-1,8,5,'#327275');disc(x-1,y-3,6,4,'#58b365');
    }
    tree(442,108,1);tree(311,109,1);
    ledge(287,107,164,28);ledge(418,116,85,13);ledge(145,124,89,11);
    for(const [x,y] of [[301,106],[324,106],[407,106],[418,106],[433,106],[461,115],[472,115],[227,123]])flower(x,y,rnd(2)?'#ffe85e':'#fff8e6');
    disc(365,107,25,2,'#498c4a');bot(328,23,2);
    star(410,74,3);star(317,78,2);star(388,95,1);
    const fade=c.createLinearGradient(82,0,310,0);
    fade.addColorStop(0,'#241655ed');fade.addColorStop(.47,'#311b6bc7');fade.addColorStop(.82,'#351f712e');fade.addColorStop(1,'#27175c00');
    r(0,0,480,132,fade);
    for(let i=0;i<60;i++)r(rnd(227),rnd(132),1,1,rnd(3)?'#624795':'#8164b2');
    star(9,69,1,'#c69bf9');star(201,93,2,'#c69bf9');star(166,17,1,'#c69bf9');
  }
  function lettering(){
    const word=document.getElementById('wordmark');
    const patterns={
      E:['11111','11000','11110','11000','11000','11111'],C:['01111','11000','11000','11000','11000','01111'],
      O:['011110','110011','110011','110011','110011','011110'],A:['011110','110011','110011','111111','110011','110011'],
      R:['111110','110011','110011','111110','110110','110011'],D:['111110','110011','110011','110011','110011','111110']};
    const {sprite}=painter(word,122,12);
    let x=0;
    [...'ECO ARCADE'].forEach((l,i)=>{
      if(l===' '){x+=6;return}
      sprite(x,0,patterns[l],{'1':i<3?'#6840d9':ink},2);x+=patterns[l][0].length*2+2;
    });
    const title=document.getElementById('headline');
    const {r}=painter(title,125,25);
    function paint(x,y,shadow){
      const b=(a,t,w,h,color='#fffdfc')=>r(x+a,y+t,w,h,shadow||color);
      const j=(a,t,w,h)=>b(a,t,w,h,'#ffda47');
      // 지
      b(0,1,13,3);b(5,4,3,5);
      for(let i=0;i<5;i++){b(4-i,8+i*1.75,3,3);b(6+i,8+i*1.75,3,3)}
      b(15,0,3,20);
      function gu(left,f){ f(left+1,1,16,3);f(left+14,3,3,6);f(left,10,19,3);f(left+8,13,3,7) }
      gu(21,b);
      // 를
      for (const top of [0,12]) {
        b(44,top,16,2);b(57,top+2,3,1);b(44,top+3,16,2);
        b(44,top+5,3,1);b(44,top+6,16,2);
      }
      b(42,9,20,2);
      gu(68,j);
      // 해
      j(93,1,6,3);j(90,5,12,3);j(92,9,8,3);j(90,11,3,6);j(99,11,3,6);j(92,16,8,3);
      j(103,0,3,20);j(106,8,2,3);j(108,0,3,20);
    }
    title.width=142;
    function draw(x,y,shadow){
      paint(x,y,shadow);
      const q=(a,t,w,h)=>r(x+a,y+t,w,h,shadow||'#ffda47');
      q(114,1,11,3);q(122,4,3,4);q(114,8,11,3);q(114,11,3,5);q(114,15,12,3);
      q(127,0,3,20);q(130,8,4,3);q(136,0,5,10);q(137,10,3,4);q(136,15,5,5);
    }
    draw(1,4,'#180d3d');draw(1,3,'#180d3d');draw(0,2,'#512676');draw(0,0);
  }
  function illustration(id){
    const cv=document.createElement('canvas');
    const {r,box,disc,rnd,sprite,grad,star,cloud,hill,coin,tree,flower,turf,bot}=painter(cv,160,100,500+Number(id));
    const sea=id==='37'||id==='42'||id==='47',snow=id==='55',night=id==='23'||id==='21';
    const boxy=(x,y,w,h,color)=>{box(x,y,w,h,2,ink);box(x+1,y+1,w-2,h-2,1,color)};
    function bottle(x,y){
      boxy(x,y,8,12,'#7ae8ef');r(x+2,y-2,4,3,ink);r(x+2,y-3,4,2,'#ff716c');r(x+1,y+4,6,4,'#fff6c2');r(x+1,y+2,1,8,'#fff');
    }
    function bin(x,y,c,scale=1){
      sprite(x,y,['..kkkkkkkkk..','kkccccccccckk','kwwwwccccccck','kkkkkkkkkkkkk','.kccccccccck.','.kcwckkkccck.','.kcwkkckkcck.','.kcckccckcck.','.kccckkkccck.','.kccccccccck.','.kdddddddddk.','..kkkkkkkkk..'],{k:ink,c,w:'#eeffff',d:'#345c80'},scale);
    }
    if(sea){
      grad(id==='42'?['#64e4ec','#1c8cbf','#273d8d','#141644']:['#b0fff2','#2fb4e3','#1f72bd','#27295e'],0,100,24);
      for(let i=0;i<85;i++)r(rnd(160),rnd(10),2+rnd(12),1,'#a5fff5');
      for(let x=0;x<6;x++){
        let start=24+rnd(161);
        for(let i=0;i<72;i+=2)r(start-i*.64,i,3+x,2,'#bdfaff22');
      }
      for(let k=0;k<27;k++){
        const a=rnd(160),b=rnd(80),size=rnd(3)+1;
        disc(a,b,size,size,'#a1edff99');disc(a,b,size-1,size-1,'#298ac4');r(a-1,b-1,1,1,'white');
      }
      hill(83,8,13,'#235397','#2169ac');hill(94,7,15,'#15436b','#247889');
      for(let k=0;k<25;k++){
        const x=rnd(160),ht=6+rnd(24),cl=['#ef7b92','#37b38f','#218671','#ffac86'][rnd(4)];
        for(let i=0;i<ht;i+=2)r(x+Math.cos(i/4)*3,100-i,3,3,cl);
      }
      if(id==='47'){
        boxy(104,62,31,23,'#ff9b43');r(104,70,31,3,ink);r(108,63,3,21,gold);r(128,63,3,21,gold);
        boxy(116,69,7,7,gold);star(117,56,3);
        sprite(29,24,['................kkk..','...kkkkkk......kgggk.','..kltltltk....klllllk','.kgtgtgtgtk...klklllk','kltgtgtgtglk..klllllk','kggggggggggkkkklllgk.','.kyyyyyyyyyyyyyygkk..','..kkgggkkkggglkkk....','...kggk...kkglk......','...klk......kllk.....','....k........kk......'],{k:ink,l:'#bcf467',g:'#40ac68',t:'#4c6b36',y:'#ffeb87'},3);
      } else {
        if(id==='37'){
          for(const [x,y] of [[24,34],[95,65],[130,29]])bottle(x,y);
          boxy(61,25,26,5,'#e5e9fe');boxy(65,29,33,25,'#ffa342');boxy(78,30,17,15,'#84f0e9');r(84,33,4,8,'#fff');
          boxy(51,40,15,16,'#ffdf46');boxy(91,49,10,7,gold);r(72,51,22,5,ink);
          for(let i=0;i<14;i++)r(75-i,56+i,4,2,ink);
          boxy(52,67,17,6,gold);r(53,72,4,5,ink);r(65,72,4,5,ink);
        } else {
          bottle(28,43);bottle(119,62);bot(62,25,1);boxy(57,56,18,7,gold);boxy(86,56,18,7,gold);boxy(57,32,8,23,gold);
          for(let i=0;i<3;i++) {r(10,10+i*6,20-4*i,3,ink);r(11,10+i*6,18-4*i,2,i===2?'#ff757a':'#87edfd')}
        }
      }
      for (const [x,y] of [[8,64],[41,17],[118,28],[133,42]]){
        sprite(x,y,['..k..','kgkk.','kgyyk','kgkk.','..k..'],{g:'#ffba4e',k:'#143c71',y:'#ffedb1'},2);
      }
    }else{
      grad(night?['#26194e','#6652ca','#f68a8c']:snow?['#629be1','#b0e6ff','#f9ffff']:id==='45'?['#5c46bd','#fc93b0','#fff2b5']:['#4f99ed','#88f1ff','#fffaaf'],0,95,32);
      if(night){
        disc(114,26,17,17,'#ffda73');disc(112,24,15,15,'#fff2af');
        for(let n=0;n<70;n++)r(rnd(160),rnd(54),1,1,'#ffd8a8');
        for(let n=0;n<22;n++){
          const x=rnd(160),y=35+rnd(34);
          r(x,y,13,80,'#362b67');r(x+3,y-4,6,5,'#362b67');
          for(let j=2;j<42;j+=5)for(let k=2;k<12;k+=4)if(rnd(2))r(x+k,y+j,2,2,'#ffb571');
        }
      }else{
        for(const [x,y] of [[-11,25],[64,32],[129,14]])cloud(x,y,40,'#cdd6fc','#ffeff9','#fff');
        hill(64,17,9,snow?'#7ea5d4':'#5193a3',snow?'#d3ebff':'#6baf9e',3);
        hill(76,12,14,snow?'#628ec2':'#367286',snow?'#c7edff':'#4a987d');
        tree(10,86,2,snow);tree(146,86,2,snow);tree(123,83,1,snow);
      }
      turf(-4,83,168,25,snow);
      if(snow){
        for(let i=0;i<105;i++)r(rnd(160),rnd(84),2,2,'#fff');
        bot(25,47);
        for(let k=0;k<3;k++){disc(70+k*12,59-k*5,4,4,'#6a92cc');disc(70+k*12,58-k*5,3,3,'white')}
        for(const [x,y] of [[106,42],[130,26],[116,66]]){
          boxy(x-10,y-8,21,16,'#685669');r(x-7,y-4,5,4,'#ffcc41');r(x+3,y-4,5,4,'#ffcc41');r(x-4,y+3,9,2,ink);r(x-3,y-11,6,4,'#353149');
        }
      }else if(id==='23'){
        for(let i=0;i<69;i++)r(47+i,60-i*.60,3,2,'#fff7d9');
        bin(17,59,'#57dfae',2);bottle(112,15);coin(93,44);coin(123,44);bot(66,48);
      }else if(id==='21'){
        sprite(22,33,['.k........k.','.kykkkkkkyk.','.kqppppppqk.','kppppppppppk','kpkkppppkkpk','kpwwkppkwwpk','kppppppppppk','kppkkkkkkppk','.kpwkwkwkpk.','..kppppppk..','..kkk..kkk..'],{k:ink,y:gold,p:'#d05486',q:'#f18e97',w:'white'},4);
        bot(96,47);bottle(73,69);bottle(139,69);star(92,34);
      }else if(id==='51'){
        bin(61,47,'#61de81',3);bot(14,48);bottle(115,69);bottle(45,69);coin(75,22);star(93,28,3);
      }else if(id==='52'){
        turf(16,60,40,15);turf(63,44,35,15);turf(115,26,41,14);tree(135,26);tree(29,60);bot(59,8);coin(106,10);tree(103,83);
      }else if(id==='45'){
        for(const dir of [-1,1]) {
          disc(80+dir*19,36,13,16,'#e5ffff');disc(80+dir*18,37,11,12,'#94efe4');disc(80+dir*15,53,10,9,'#fff4ae');
        }
        bot(61,21);
        for(let i=0;i<11;i++)star(24+rnd(115),12+rnd(58),rnd(2)+1);
        for(let x=5;x<160;x+=10)flower(x,82,rnd(2)?'#ffbfd9':gold);
      }else{
        for (let i=0;i<5;i++)bottle(22+i*27,15+rnd(21));
        bot(52,47);bin(79,59,'#e482e2',2);star(93,47,3);flower(34,82);flower(130,82);
      }
    }
    cv.setAttribute('aria-hidden','true');
    return cv.toDataURL('image/png');
  }
  return {hero,lettering,illustration};
})();

