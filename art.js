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


// Night scene, painted once, with snow drawn over it.
const sc=document.querySelector('#scene').getContext('2d'),bg=document.createElement('canvas');bg.width=320;bg.height=180;{const c=bg.getContext('2d'),R=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
['#08122b','#0b1836','#0f1f47','#152a5c','#1d3a74','#2a4d8c'].forEach((k,i)=>{R(k,0,i*24,320,60);if(i)for(let x=0;x<320;x+=2)R(k,x+i%2,i*24-1,1,1)});
for(let i=0;i<70;i++)R(i%5?'#cfe0ff':'#ffd966',(i*73)%320,(i*41)%95,1,1);
for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++)if(x*x+y*y<170)R((x+3)**2+(y-2)**2<9||(x-5)**2+(y+5)**2<5?'#e0cf96':'#fff3c4',262+x,38+y,1,1);
const hill=(k,b,a,f)=>{for(let x=0;x<320;x++){const y=Math.round(b+Math.sin(x/f)*a);R(k,x,y,1,180-y)}};
const pine=(x,y,s,a,b)=>{R('#4a2a18',x-s,y-2*s,2*s,3*s);for(let l=0;l<3;l++)for(let j=0;j<4;j++){const w=(j+1+l)*s*2,yy=y-(3-l)*4*s-2*s+j*s+l*s;R(a,x-w/2,yy,w,s);R(b,x,yy,w/2,s);if(!j)R('#fff',x-w/2,yy,w,s)}};
hill('#5f86bd',128,7,38);for(let i=0;i<15;i++)pine(i*23+5,136+(i%3)*3,2,'#1c5a50','#164840');
hill('#a9c8ea',146,5,55);
R('#7a4325',226,118,52,34);R('#5c3019',226,124,52,1);R('#5c3019',226,132,52,1);R('#5c3019',226,140,52,1);for(let i=0;i<9;i++){R('#8f1626',222+i*3,117-i*2,60-i*6,2);R('#fff',222+i*3,116-i*2,60-i*6,1)}R('#5c3019',264,96,7,12);R('#fff',263,94,9,3);R('#ffd966',233,126,11,11);R('#7a4325',238,126,1,11);R('#7a4325',233,131,11,1);R('#18784a',251,128,12,24);R('#ffd966',260,140,1,2);R('#dc2f3f',255,132,4,4);
pine(28,162,4,'#18784a','#115a38');pine(72,158,3,'#1f8a57','#166841');pine(300,166,4,'#18784a','#115a38');
hill('#eaf4ff',160,4,30);hill('#fff',170,3,44);
for(let x=0;x<320;x++){const y=5+Math.round(5*Math.abs(Math.sin(x/320*Math.PI*6)));R('#0b2a20',x,y,1,1);if(x%13==6)R(['#dc2f3f','#ffd966','#2fa35f','#8fd3ff'][(x-6)/13%4],x-1,y+1,3,4)}}
const fl=Array.from({length:70},(_,i)=>[(i*67)%320,(i*31)%180,.25+(i%4)*.15,i%6?1:2]);
const snow=()=>{sc.drawImage(bg,0,0);sc.fillStyle='#fff';for(const f of fl){f[1]=(f[1]+f[2])%180;sc.fillRect(Math.round(f[0]+Math.sin(f[1]/14+f[0])*4),Math.round(f[1]),f[3],f[3])}};
snow();const calm=matchMedia('(prefers-reduced-motion:reduce)');setInterval(()=>{if(!calm.matches&&!document.hidden)snow()},50);
