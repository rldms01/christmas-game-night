// Pixel characters and the snowy night scene.
const PAL={k:'#1b1230',w:'#fff',r:'#dc2f3f',R:'#8f1626',g:'#2fa35f',G:'#18784a',s:'#ffd3a8',p:'#ff8fa0',b:'#a8642f',B:'#6b3a1c',y:'#ffd966',o:'#ff9f1c',c:'#8fd3ff',n:'#33467f',t:'#e8b987',d:'#cf8445'};
// Left half of each 16x16 character; the right half is mirrored.
const CH={
Santa:'......ww|.....krr|....krrr|...krrrr|..wwwwww|..wwwwww|..ksssss|..kssnss|..kpsssp|..kwwwww|..kwwwwR|...kwwww|..krrwww|..krrrrr|..krkkky|...kkk..',
Snowman:'....kkkk|....knnn|....krrr|..kkkkkk|...kwwww|..kwwwww|..kwwkww|..kwpwwo|...kwwww|..rrrrrr|.kwwwwww|.kwwwwwk|.kwwwwww|.kwwwwwk|..kwwwww|...kkkkk',
Reindeer:'.b..b...|.b.bb...|.bbb....|...bb...|...kbbbb|.kkkbbbb|.ktbbbbb|..kbbkbb|..kbbkbb|..kbpttt|...kttrr|...kttrr|....kttt|...krrrr|...kbbby|...kkkkk',
Elf:'.......y|......kg|.....kgg|....kggg|...kgggg|..rrrrrr|..kooooo|kkkossss|kssssnss|.ksssnss|..kpssss|...ksssR|....kkkk|..kggggr|..kgrrry|...kkkk.',
Penguin:'......ww|.....krr|....krrr|...wwwww|...knnnn|..knnnnn|..knwwnn|..knwkww|..knpwoo|..knwwwo|.knnwwww|.knnwwww|.knnwwww|..knwwww|...knwww|...ooo..',
Gingerbread:'....kkkk|...kdddd|..kddddd|..kwdddd|..kddkdd|..kdpddd|..kdddww|...kdddd|.kkkrrrr|kwdddddd|kwdddddr|.kkddddd|..kddddg|..kddddd|..kwwdkk|...kkk..',
'Polar bear':'..kkk...|.kwwwkkk|.kwpwwww|.kkwwwww|..kwwwww|..kwwkww|..kwwkww|..kpwwkk|..kwwwwk|...kwwww|..gggggg|..gGgGgG|.kwwwwww|.kwwwwww|.kwwwwww|..kkkkk.',
'Tiny tree':'.......y|......yy|......kg|.....kgg|....kggr|...kgggg|.....kgg|....kggg|...kggkg|..kgpggg|.kgggggR|...kgggg|..kgcggr|.kyggggg|.kkkkkkk|......BB'};
const names=Object.keys(CH);
const px=(c,n,x0,y0,s)=>CH[n].split('|').forEach((h,y)=>[...h,...[...h].reverse()].forEach((k,x)=>{if(PAL[k]){c.fillStyle=PAL[k];c.fillRect(x0+x*s,y0+y*s,s,s)}}));
const URLS={};for(const n of names){const c=document.createElement('canvas');c.width=c.height=16;px(c.getContext('2d'),n,0,0,1);URLS[n]=c.toDataURL()}
const sp=(n,w)=>`<img class="sp" src="${URLS[n]}" width="${w}" height="${w}" alt="${n}">`;


// ---------- Backgrounds: 320x180 pixel scenes, painted once, with snow drawn over them ----------
const PLACES={cabin:'The North Pole',kingston:'Kingston, Jamaica',newyork:'New York, USA',london:'London, UK',seoul:'Seoul, Korea',boston:'Boston, USA'};
const PAINT={};
function kit(c){
 const R=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)};
 const L=(k,x0,y0,x1,y1,s=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)R(k,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,s,s)};
 const O=(k,x,y,r)=>{for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.6));R(k,x-w,y+j,w*2+1,1)}};
 const tri=(k,x,y,w,h)=>{for(let j=0;j<h;j++){const q=Math.max(1,Math.round(w*(j+1)/h));R(k,x-q/2,y+j,q,1)}};
 const sky=k=>{const h=Math.ceil(150/k.length);k.forEach((q,i)=>{R(q,0,i*h,320,180-i*h);if(i)for(let x=0;x<320;x+=2)R(q,x,i*h-1,1,1)});for(let i=0;i<70;i++)R(i%5?'#cfe0ff':'#ffd966',(i*73)%320,(i*41)%85,1,1)};
 const moon=(x,y,r=11)=>{O('#fff3c4',x,y,r);O('#e0cf96',x-3,y+2,2);O('#e0cf96',x+5,y-4,1)};
 const wins=(x,y,w,h,k='#ffd966',dx=4,dy=5,seed=1)=>{for(let j=0;j*dy<h-2;j++)for(let i=0;i*dx<w-2;i++)if((i*7+j*13+i*j*3+seed)%5>1)R(k,x+2+i*dx,y+2+j*dy,2,2)};
 const block=(k,x,y,w,b,seed=1,win='#ffd966')=>{R(k,x,y,w,b-y);wins(x,y,w,b-y,win,4,5,seed)};
 const xtree=(x,b,h,lit=1)=>{R('#4a2a18',x-2,b-5,5,5);const n=5;for(let l=0;l<n;l++)tri(l%2?'#18784a':'#1f8a57',x,b-4-h+l*h*.17,h*(.22+l*.13),h*.33);if(lit)for(let j=6;j<h;j+=5)for(let i=-j*.33;i<j*.33;i+=6)R(['#dc2f3f','#ffd966','#8fd3ff','#fff'][Math.abs(Math.round(i+j))%4],x+i,b-4-h+j,2,2);R('#ffd966',x-1,b-h-9,3,7);R('#ffd966',x-3,b-h-7,7,3)};
 const ground=(k,b,a,f)=>{for(let x=0;x<320;x++){const y=Math.round(b+Math.sin(x/f)*a);R(k,x,y,1,180-y)}};
 const bulbs=(q,top=5,d=5,n=6)=>{for(let x=0;x<320;x++){const y=top+Math.round(d*Math.abs(Math.sin(x/320*Math.PI*n)));R('#0b2a20',x,y,1,1);if(x%13==6)R(q[(x-6)/13%q.length],x-1,y+1,3,4)}};
 return{R,L,O,tri,sky,moon,wins,block,xtree,ground,bulbs}}
const XMAS=['#dc2f3f','#ffd966','#2fa35f','#8fd3ff'];

PAINT.cabin=({R,sky,moon,bulbs})=>{sky(['#08122b','#0b1836','#0f1f47','#152a5c','#1d3a74','#2a4d8c']);moon(262,38,13);
const hill=(k,b,a,f)=>{for(let x=0;x<320;x++){const y=Math.round(b+Math.sin(x/f)*a);R(k,x,y,1,180-y)}};
const pine=(x,y,s,a,b)=>{R('#4a2a18',x-s,y-2*s,2*s,3*s);for(let l=0;l<3;l++)for(let j=0;j<4;j++){const w=(j+1+l)*s*2,yy=y-(3-l)*4*s-2*s+j*s+l*s;R(a,x-w/2,yy,w,s);R(b,x,yy,w/2,s);if(!j)R('#fff',x-w/2,yy,w,s)}};
hill('#5f86bd',128,7,38);for(let i=0;i<15;i++)pine(i*23+5,136+(i%3)*3,2,'#1c5a50','#164840');
hill('#a9c8ea',146,5,55);
R('#7a4325',226,118,52,34);R('#5c3019',226,124,52,1);R('#5c3019',226,132,52,1);R('#5c3019',226,140,52,1);for(let i=0;i<9;i++){R('#8f1626',222+i*3,117-i*2,60-i*6,2);R('#fff',222+i*3,116-i*2,60-i*6,1)}R('#5c3019',264,96,7,12);R('#fff',263,94,9,3);R('#ffd966',233,126,11,11);R('#7a4325',238,126,1,11);R('#7a4325',233,131,11,1);R('#18784a',251,128,12,24);R('#ffd966',260,140,1,2);R('#dc2f3f',255,132,4,4);
pine(28,162,4,'#18784a','#115a38');pine(72,158,3,'#1f8a57','#166841');pine(300,166,4,'#18784a','#115a38');
hill('#eaf4ff',160,4,30);hill('#fff',170,3,44);
bulbs(XMAS)};

PAINT.kingston=({R,L,O,tri,sky,moon,bulbs})=>{
 sky(['#141a4a','#2b2160','#5a2a72','#93386f','#cf5560','#f58a52','#ffb95e']);moon(160,62,10);
 // Blue Mountains over the harbour
 for(let x=0;x<320;x++){const a=96+Math.round(13*Math.sin(x/37+1)+6*Math.sin(x/13)),b=108+Math.round(8*Math.sin(x/29+4)+3*Math.sin(x/9));R('#4a4f96',x,a,1,60);R('#2f3a7c',x,b,1,50)}
 for(let i=0;i<46;i++)R('#ffd966',(i*37)%320,116+(i*7)%9,1,1);
 R('#1c6f8c',0,126,320,30);for(let i=0;i<70;i++)R(i%3?'#3fa3b8':'#ffcf8a',(i*53)%320,128+(i*11)%25,5+i%6,1);
 // Lighthouse at the harbour mouth
 R('#2f3a7c',134,125,44,3);R('#fff',152,96,8,30);R('#dc2f3f',152,103,8,5);R('#dc2f3f',152,114,8,5);R('#1b1230',151,93,10,3);R('#ffd966',153,88,6,5);tri('#dc2f3f',156,83,10,5);
 // Sand
 for(let x=0;x<320;x++){const y=149+Math.round(3*Math.sin(x/31));R('#fff',x,y-1,1,1);R('#f2cf8d',x,y,1,40);if(x%3==0)R('#d9ad68',x,y+6+(x*7)%22,1,1)}
 // Devon House
 const h=214;R('#e9eef7',h,112,82,42);R('#fff',h+25,106,32,48);tri('#c9d3e6',h+41,96,38,10);R('#7d8db3',h-2,110,28,3);R('#7d8db3',h+56,110,28,3);
 for(const x of[4,14,61,71])for(const y of[117,136]){R('#ffd966',h+x,y,7,11);R('#18784a',h+x-1,y,1,11);R('#18784a',h+x+7,y,1,11)}
 for(const x of[27,35,46,54])R('#b9c5dd',h+x,108,2,46);R('#b9c5dd',h+25,129,32,2);R('#ffd966',h+38,114,7,12);R('#8f1626',h+37,136,9,18);O('#18784a',h+41,140,2);R('#dc2f3f',h+41,142,1,2);
 for(let x=0;x<82;x+=5)R(XMAS[x/5%4],h+x,131,2,2);
 // Palms wrapped in lights
 const palm=(x,b,t,l)=>{for(let i=0;i<t;i++){const q=x+Math.round(l*Math.sin(i/t*1.6));R(i%6<1?'#5c3019':'#8a5230',q,b-i,5,1);if(i%7==3&&i<t-8)R(XMAS[(i>>2)%4],q+(i%2)*3,b-i,2,2)}
  const q=x+Math.round(l)+2,y=b-t;for(const[dx,dy,u]of[[-34,14,12],[-28,-2,10],[-15,24,8],[34,14,12],[28,-2,10],[15,24,8],[0,-12,2]]){for(let i=0;i<=30;i++){const v=i/30,px=q+dx*v,py=y+dy*v*v-u*Math.sin(v*2.6)*.7;R(i%4<2?'#1f8a57':'#166841',px,py,3,3);if(i%3==0)R('#18784a',px,py+2,2,4*(1-v)+1)}}
  O('#6b3a1c',q-3,y+3,2);O('#6b3a1c',q+3,y+4,2);R('#ffd966',q-1,y-16,3,7);R('#ffd966',q-3,y-14,7,3)};
 palm(30,168,88,8);palm(78,162,58,-7);palm(306,172,66,-6);
 // Presents on the beach
 for(const[x,y,a,b]of[[100,156,'#dc2f3f','#ffd966'],[114,159,'#18784a','#fff'],[190,160,'#ffd966','#1b1230']]){R(a,x,y,11,9);R(b,x+5,y-1,2,10);R(b,x+3,y-3,2,2);R(b,x+7,y-3,2,2)}
 bulbs(['#18a558','#ffd400','#dc2f3f'])};

PAINT.newyork=({R,L,O,tri,sky,moon,block,wins,xtree,ground,bulbs})=>{
 sky(['#08122b','#0f1b45','#1b2a63','#33407f','#5c5596']);moon(134,56,9);
 for(let i=0;i<22;i++)R('#26316a',i*15,92+(i*29)%32,14,70);
 [[60,96,18],[80,84,16],[134,98,20],[156,82,15],[173,94,18],[262,86,18],[283,72,17],[302,92,20]].forEach(([x,y,w],i)=>block(i%2?'#1a2150':'#141a42',x,y,w,160,i));
 // Empire State Building
 R('#7381b4',100,96,30,64);R('#7381b4',104,78,22,20);R('#8b99c9',108,66,14,14);wins(100,96,30,60);wins(104,78,22,18);R('#dc2f3f',110,61,10,5);R('#2fa35f',112,57,6,4);R('#c9d3f0',114,48,2,9);
 // Chrysler Building
 R('#5d6a9d',192,86,20,74);wins(192,86,20,70,'#ffe9a8');for(let i=0;i<5;i++){R('#c9d3f0',192+i*2,83-i*4,20-i*4,4);R('#ffd966',200-i*0,84-i*4,4,1)}R('#eef4ff',201,50,2,16);
 // Harbour and Statue of Liberty
 R('#1d3a74',0,146,96,34);for(let i=0;i<18;i++)R('#4a6cab',(i*19)%92,148+(i*7)%14,6,1);
 R('#a89a86',20,128,24,24);R('#8b7e6c',16,146,32,8);R('#c6b8a2',23,122,18,7);
 const v='#6fc3a4',d='#4a9a80';tri(v,32,92,20,31);R(d,34,100,2,22);R(d,29,104,1,18);R(v,29,84,7,9);R(v,30,79,5,6);R(d,30,82,5,1);for(const x of[27,30,32,34,37])R(v,x,75+Math.abs(x-32)/2,1,4);R(v,38,72,3,18);R('#ffd966',37,66,5,5);R('#ff9f1c',38,63,3,3);R(v,24,91,5,9);R(d,23,93,4,7);
 // Rockefeller Center tree and rink
 R('#c2a98a',222,62,34,98);for(let i=0;i<7;i++){R('#a08a6e',225+i*4+i%2,62,1,98)}wins(222,64,34,92,'#ffd966',5,6,2);
 ground('#eaf4ff',158,2,30);R('#bfe3ff',206,161,72,9);R('#fff',206,160,72,1);R('#ffd966',204,158,2,8);R('#ffd966',278,158,2,8);xtree(240,160,66);
 R('#dc2f3f',216,157,3,6);R('#ffd3a8',216,154,3,3);R('#2fa35f',262,158,3,6);R('#ffd3a8',262,155,3,3);
 // Yellow taxi
 R('#ffc400',112,158,28,7);R('#ffc400',118,153,15,6);R('#bfe3ff',120,154,5,4);R('#bfe3ff',127,154,5,4);R('#1b1230',115,164,5,4);R('#1b1230',131,164,5,4);R('#fff',123,151,5,2);tri('#1f8a57',126,146,10,6);
 bulbs(XMAS)};

PAINT.london=({R,L,O,tri,sky,moon,block,wins,xtree,ground,bulbs})=>{
 sky(['#0a1230','#141d47','#242b5e','#3d3d72','#6a5783']);moon(178,60,9);
 for(let i=0;i<20;i++)R('#232a5a',i*17,104+(i*23)%22,16,50);
 // London Eye
 const cx=60,cy=100,r=40;for(let a=0;a<24;a++){const t=a*Math.PI/12;if(a%2)L('#5a6aa8',cx,cy,cx+Math.cos(t)*r,cy+Math.sin(t)*r)}
 for(let a=0;a<360;a++){const t=a*Math.PI/180;R('#c9d3f0',cx+Math.cos(t)*r,cy+Math.sin(t)*r,1,1);R('#8fa0d6',cx+Math.cos(t)*(r-3),cy+Math.sin(t)*(r-3),1,1)}
 for(let a=0;a<24;a++){const t=a*Math.PI/12;R(XMAS[a%4],cx+Math.cos(t)*(r+2)-1,cy+Math.sin(t)*(r+2)-1,3,3)}L('#eef4ff',cx,cy,cx-20,150,2);L('#eef4ff',cx,cy,cx+20,150,2);O('#eef4ff',cx,cy,3);
 // Houses of Parliament and Big Ben
 const s='#c99b55',q='#a07838';R(s,176,118,96,38);for(let i=0;i<16;i++){R(q,177+i*6,118,1,38);R(s,177+i*6,113,2,6);R('#ffd966',179+i*6,123,3,8);R('#ffd966',179+i*6,137,3,9)}R(s,176,100,16,56);R(q,180,104,2,46);R(q,186,104,2,46);for(const x of[176,183,190])R(s,x,95,2,6);
 R(s,256,78,24,78);for(const x of[260,266,269,275])R(q,x,98,1,56);R(q,254,76,28,3);R(q,254,97,28,2);O('#1b1230',268,87,8);O('#fff8dc',268,87,7);R('#1b1230',268,81,1,7);R('#1b1230',268,87,5,1);R(s,257,69,22,7);for(let i=0;i<5;i++)R('#ffd966',259+i*4,70,2,5);tri('#3f5a55',268,50,22,19);R('#ffd966',268,44,1,7);
 // River and bridge
 R('#1b2c63',0,150,320,30);for(let i=0;i<40;i++)R(i%4?'#3e569c':'#ffd966',(i*47)%320,152+(i*5)%9,6,1);
 ground('#eaf4ff',163,1,30);
 // Double-decker bus
 R('#dc2f3f',108,140,50,27);R('#8f1626',108,153,50,2);for(let i=0;i<6;i++)R('#ffe9a8',111+i*8,143,6,7);for(let i=0;i<5;i++)R('#ffe9a8',111+i*8,157,6,5);R('#1b1230',151,156,5,11);O('#1b1230',118,167,4);O('#1b1230',146,167,4);O('#c9d3f0',118,167,1);O('#c9d3f0',146,167,1);R('#fff',108,138,50,2);
 // Phone box
 R('#dc2f3f',292,130,18,38);R('#8f1626',290,166,22,3);R('#fff',291,127,20,3);R('#fff',294,133,14,3);for(let j=0;j<5;j++)for(let i=0;i<3;i++)R('#ffe9a8',295+i*4,138+j*5,3,4);
 xtree(20,168,44);bulbs(XMAS)};

PAINT.seoul=({R,L,O,tri,sky,moon,block,wins,xtree,ground,bulbs})=>{
 sky(['#0b1030','#171a4c','#2c2466','#4a3180','#7a4693']);moon(98,60,10);
 // Namsan hill and N Seoul Tower
 for(let x=60;x<270;x++){const y=126-Math.round(34*Math.exp(-(((x-166)/48)**2)));R('#1c3b4d',x,y,1,180-y);if(x%4==0)R('#dfeeff',x,y,2,2)}
 for(let i=0;i<40;i++)R('#ffd966',100+(i*37)%130,108+(i*11)%20,1,1);
 R('#dfe6f7',164,58,5,36);R('#eef4ff',158,64,17,4);R('#8fd3ff',156,68,21,5);R('#eef4ff',158,73,17,4);R('#dfe6f7',161,77,11,3);R('#dc2f3f',165,48,3,10);R('#fff',166,38,1,11);R('#dc2f3f',166,42,1,2);
 // City with Lotte World Tower
 [[232,104,16],[250,92,14],[290,98,16],[306,86,16],[212,114,18],[0,106,14],[14,96,12]].forEach(([x,y,w],i)=>block(i%2?'#1d2358':'#151a45',x,y,w,160,i+2,i%3?'#ffd966':'#8fd3ff'));
 for(let j=0;j<104;j++){const w=Math.min(20,6+Math.round(j*.17));R('#8fa6dd',276-w/2,54+j,w,1);if(j%4==1&&j>8)R('#e6f1ff',277-w/2,54+j,w-2,1)}R('#151a45',276,54,1,9);R('#8fa6dd',273,50,2,6);R('#8fa6dd',278,50,2,6);
 // Gwanghwamun gate
 const x=26;R('#b8b4ac',x,134,96,28);for(let j=0;j<4;j++)for(let i=0;i<12;i++)R('#928e86',x+i*8+j%2*4,134+j*7,1,7);for(let j=0;j<4;j++)R('#928e86',x,134+j*7,96,1);
 for(const[a,w]of[[14,14],[40,16],[68,14]]){R('#1b1230',x+a,146,w,16);R('#1b1230',x+a+2,143,w-4,3);R('#8f1626',x+a+2,148,w-4,14)}
 const roof=(y,w)=>{for(let j=0;j<8;j++){const q=w-14+j*2;R('#2c3344',x+48-q/2,y+j,q,1)}R('#2c3344',x+48-w/2-3,y+5,5,2);R('#2c3344',x+48+w/2-2,y+5,5,2);R('#fff',x+48-w/2+8,y-1,w-16,2);R('#2fa38a',x+48-w/2+4,y+8,w-8,2)};
 R('#a8323a',x+8,122,80,12);for(let i=0;i<9;i++)R('#6e1a24',x+10+i*9,122,2,12);for(let i=0;i<8;i++)R('#ffd966',x+13+i*9,125,5,6);roof(112,104);R('#a8323a',x+18,104,60,8);for(let i=0;i<6;i++)R('#ffd966',x+22+i*9,105,5,5);roof(94,82);
 ground('#eaf4ff',160,2,34);xtree(196,166,50);
 // Lanterns and a friendly snowman
 for(const[a,b,c]of[[136,132,'#dc2f3f'],[152,138,'#ffd966'],[222,134,'#2fa35f'],[238,140,'#8fd3ff']]){R('#5c3019',a+3,b-6,1,36);R('#1b1230',a,b-1,8,1);R(c,a-1,b,10,9);R('#fff8dc',a+2,b+2,4,5);R('#1b1230',a,b+9,8,1);R(c,a+3,b+10,2,4)}
 O('#fff',300,164,7);O('#fff',300,152,5);R('#1b1230',298,151,1,1);R('#1b1230',302,151,1,1);R('#ff9f1c',300,153,3,1);R('#dc2f3f',295,156,11,2);R('#1b1230',296,145,9,2);R('#1b1230',298,141,5,4);
 bulbs(XMAS)};

PAINT.boston=({R,L,O,tri,sky,moon,block,wins,xtree,ground,bulbs})=>{
 sky(['#09132e','#10204c','#1d3468','#345086','#6a7ba8']);moon(60,60,9);
 for(let i=0;i<20;i++)R('#1c2c5e',i*17,108+(i*19)%22,16,40);
 // Prudential Tower, Hancock Tower and Custom House Tower
 R('#3c4f86',12,76,22,84);wins(12,82,22,76,'#ffd966',4,4,3);R('#8fa0d6',12,76,22,4);R('#c9d3f0',22,64,1,12);
 R('#6f9bd1',42,68,18,92);for(let j=0;j<22;j++)R('#8fb8e6',42,70+j*4,18,1);R('#4c76ad',57,68,3,92);
 R('#c6b8a2',74,98,16,60);wins(74,98,16,56);tri('#a89a86',82,80,16,18);O('#fff8dc',82,102,3);R('#1b1230',82,100,1,3);R('#ffd966',82,74,1,7);
 // Zakim Bridge
 const deck=134;for(const m of[128,204]){for(let i=1;i<9;i++){L('#a9bbe8',m,82+i*2,m-i*5,deck);L('#a9bbe8',m,82+i*2,m+i*5,deck)}R('#eef4ff',m-2,68,5,32);tri('#eef4ff',m,60,5,8);L('#eef4ff',m-2,98,m-11,deck+18,3);L('#eef4ff',m,98,m+9,deck+18,3);R('#8fd3ff',m,70,1,28)}
 R('#dfe6f7',84,deck,164,4);R('#7f8fc2',84,deck+4,164,2);for(let x=88;x<246;x+=8)R(XMAS[x/8%4],x,deck-2,2,2);
 // Charles River
 R('#1d3a74',0,148,250,20);for(let i=0;i<36;i++)R(i%4?'#4a6cab':'#ffd966',(i*43)%246,150+(i*5)%10,6,1);
 // Beacon Hill brick houses
 for(let n=0;n<3;n++){const x=236+n*28,k=['#9c4030','#84352a','#a84a36'][n],y=[92,86,95][n];R(k,x,y,28,80);R('#5a221b',x,y-3,28,3);R('#fff',x,y-5,28,2);R('#5a221b',x+19,y-13,5,9);R('#fff',x+18,y-14,7,2);for(let j=0;j<3;j++)for(const w of[4,17]){if(j==2&&w==17)continue;const wy=y+7+j*21;R('#ffd966',x+w,wy,7,12);R('#fff',x+w+3,wy,1,12);R('#fff',x+w,wy+5,7,1);R('#1b1230',x+w-2,wy,2,12);R('#1b1230',x+w+7,wy,2,12);R('#fff',x+w-2,wy+12,11,1);R('#dc2f3f',x+w+2,wy+13,3,2)}R(['#18784a','#1b1230','#8f1626'][n],x+16,y+52,9,28);R('#fff',x+15,y+49,11,3);O('#1f8a57',x+20,y+59,2);R('#dc2f3f',x+20,y+61,1,2)}
 ground('#eaf4ff',163,2,28);xtree(166,170,40);xtree(26,170,48);
 // Gas lamps
 for(const x of[228,70]){R('#1b1230',x,140,2,30);R('#1b1230',x-3,131,8,9);R('#ffd966',x-1,133,4,6);tri('#1b1230',x+1,127,9,4);R('#dc2f3f',x-2,144,6,3)}
 // Duckling statues in Santa hats
 for(let i=0;i<4;i++){const x=92+i*13,b=i?0:3;R('#b98a3e',x,168-b,8+b,4+b);R('#b98a3e',x+5+b,163-b*2,4,5+b);R('#ff9f1c',x+9+b,165-b*2,2,1);R('#dc2f3f',x+5+b,161-b*2,4,2);R('#fff',x+4+b,160-b*2,2,1)}
 bulbs(XMAS)};

const cache={};
const sceneOf=n=>{if(!cache[n]){const b=cache[n]=document.createElement('canvas');b.width=320;b.height=180;PAINT[n](kit(b.getContext('2d')))}return cache[n]};
const sceneURL=n=>sceneOf(n).url||(sceneOf(n).url=sceneOf(n).toDataURL());
const sc=document.querySelector('#scene').getContext('2d');let place='cabin',tick=0;
const fl=Array.from({length:70},(_,i)=>[(i*67)%320,(i*31)%180,.25+(i%4)*.15,i%6?1:2]);
function weather(){sc.drawImage(sceneOf(place),0,0);tick++;
 if(place=='kingston'){for(let i=0;i<34;i++){const[x,y]=fl[i];if(Math.sin(tick/9+i*1.7)>-.1){sc.fillStyle=i%3?'#fff6a8':'#b8ff8a';sc.fillRect(Math.round(x+Math.sin(tick/40+i)*9),Math.round(70+y*.55+Math.cos(tick/50+i*2)*6),i%5?1:2,i%5?1:2)}}return}
 sc.fillStyle='#fff';for(const f of fl){f[1]=(f[1]+f[2])%180;sc.fillRect(Math.round(f[0]+Math.sin(f[1]/14+f[0])*4),Math.round(f[1]),f[3],f[3])}}
const setPlace=n=>{if(place!=n){place=n;weather()}};
weather();const calm=matchMedia('(prefers-reduced-motion:reduce)');setInterval(()=>{if(!calm.matches&&!document.hidden)weather()},50);
