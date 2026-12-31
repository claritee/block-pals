// Dot-to-dot pictures (300 x 300): corner points in drawing order, plus the details that appear once the outline is joined.
const face=(x,y,g=26)=>eye(x-g,y,9)+eye(x+g,y,9)+smile(x,y+24,14);
const JOIN=[
{c:'#ffc928',p:Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,r=i%2?62:128;return[150+r*Math.cos(a),158+r*Math.sin(a)]}),d:face(150,146,22)},
{c:'#ef3e36',p:[[150,40],[274,142],[234,142],[234,255],[66,255],[66,142],[26,142]],d:'<path d="M124 252v-66h52v66z" fill="#8a4b22"/><circle cx="165" cy="222" r="5" fill="#ffc928"/><g fill="#bfe9ff"><rect x="80" y="146" width="34" height="30"/><rect x="186" y="146" width="34" height="30"/></g><circle cx="150" cy="105" r="15" fill="#ffc928"/>'},
{c:'#25b4c9',p:[[35,150],[85,95],[155,85],[212,120],[272,72],[272,228],[212,180],[155,215],[85,205]],d:eye(85,138,10)+smile(72,166,14)+'<path d="M130 120q24 30 0 60M160 128q18 22 0 44" fill="none" stroke="#1787a0" stroke-width="6" stroke-linecap="round"/>'},
{c:'#1f5fe0',p:[[158,35],[236,185],[272,185],[230,258],[70,258],[28,185],[100,185]],d:'<path d="M158 46L228 182H107z" fill="#fff"/><path d="M34 188H266L254 210H46z" fill="#ffc928"/><g fill="#fff"><circle cx="100" cy="238" r="9"/><circle cx="150" cy="238" r="9"/><circle cx="200" cy="238" r="9"/></g>'},
{c:'#e8518a',p:[[150,95],[190,52],[242,58],[264,110],[236,172],[150,258],[64,172],[36,110],[58,58],[110,52]],d:face(150,128)},
{c:'#ff8a1f',p:[[150,30],[192,95],[192,185],[240,255],[178,232],[122,232],[60,255],[108,185],[108,95]],d:'<circle cx="150" cy="118" r="24" fill="#fff"/><circle cx="150" cy="118" r="17" fill="#25b4c9"/><path d="M126 238h48l-24 46z" fill="#ef3e36"/>'},
{c:'#7b3fc4',p:[[45,85],[100,155],[150,50],[200,155],[255,85],[238,245],[62,245]],d:'<path d="M66 212h168l-3 24H69z" fill="#ffc928"/><g fill="#ef3e36"><circle cx="105" cy="224" r="8"/><circle cx="195" cy="224" r="8"/></g><circle cx="150" cy="224" r="8" fill="#25b4c9"/>'},
{c:'#8d8aa8',p:[[55,45],[112,88],[188,88],[245,45],[255,170],[205,248],[95,248],[45,170]],d:face(150,150,36)+'<path d="M55 165l40 8M55 198l40-8M245 165l-40 8M245 198l-40-8" stroke="#1b1a3a" stroke-width="4" stroke-linecap="round"/>'},
{c:'#43c465',p:[[40,60],[95,95],[125,45],[150,90],[175,45],[205,95],[260,60],[245,180],[150,260],[55,180]],d:'<path d="M85 112l45 20M215 112l-45 20" stroke="#1b1a3a" stroke-width="9" stroke-linecap="round"/>'+eye(110,146,10)+eye(190,146,10)+'<path d="M105 184h90q-10 44-45 44t-45-44z" fill="#8c1f3b"/><path d="M110 184l10 17 11-17zM169 184l11 17 10-17z" fill="#fff"/>'},
];
function joinDots(p,n){ // split the longest side until there are n dots
  p=p.map(q=>[...q]);
  while(p.length<n){let b=0,bd=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length],d=Math.hypot(q[0]-r[0],q[1]-r[1]);if(d>bd+.01){bd=d;b=i}});const q=p[b],r=p[(b+1)%p.length];p.splice(b+1,0,[(q[0]+r[0])/2,(q[1]+r[1])/2])}
  return p;
}

// Spot the difference: places (300 x 200) and the small things that sit in them (120 x 120, one colour each).
const PLACES=[
  '<rect width="300" height="200" fill="#bfe9ff"/><path d="M0 110q80-50 160-8t140-14v112H0z" fill="#8edb8f"/><path d="M0 140q120-30 300 0v60H0z" fill="#5cc26a"/>',
  '<rect width="300" height="200" fill="#ffe3a6"/><path d="M0 84h300v50H0z" fill="#25b4c9"/><path d="M0 128q38 14 75 0t75 0 75 0 75 0v72H0z" fill="#ffd27a"/>',
  '<rect width="300" height="200" fill="#3b2f7f"/><g fill="#fff"><circle cx="20" cy="20" r="2"/><circle cx="98" cy="30" r="2"/><circle cx="200" cy="18" r="2"/><circle cx="282" cy="60" r="2"/><circle cx="100" cy="85" r="2"/><circle cx="205" cy="80" r="2"/></g><path d="M0 130q150-36 300 0v70H0z" fill="#a68be0"/>'];
const THINGS={
  balloon:c=>`<path d="M60 84q-8 14 2 34" fill="none" stroke="#1b1a3a" stroke-width="3"/><ellipse cx="60" cy="44" rx="34" ry="40" fill="${c}"/><path d="M52 90l8-10 8 10z" fill="${c}"/><ellipse cx="47" cy="30" rx="7" ry="11" fill="#fff" opacity=".6"/>`,
  star:c=>`<path d="M60 6l16 35 38 4-28 26 8 38-34-19-34 19 8-38L6 45l38-4z" fill="${c}"/>`,
  kite:c=>`<path d="M60 4l36 44-36 48-36-48z" fill="${c}"/><path d="M60 4v92M24 48h72" stroke="#fff" stroke-width="4"/><path d="M60 96q14 8 0 22" fill="none" stroke="#1b1a3a" stroke-width="4"/>`,
  flower:c=>`<path d="M60 60v58" stroke="#17884a" stroke-width="8"/><path d="M60 104q24 2 28-20-24-2-28 20z" fill="#17884a"/>${[0,72,144,216,288].map(a=>`<circle cx="60" cy="22" r="17" fill="${c}" transform="rotate(${a} 60 44)"/>`).join('')}<circle cx="60" cy="44" r="13" fill="#fff"/>`,
  block:c=>`<path d="M22 34h30v14H22zM68 34h30v14H68z" fill="${c}"/><rect x="10" y="44" width="100" height="70" rx="8" fill="${c}"/><path d="M10 98h100v8q0 8-8 8H18q-8 0-8-8z" fill="#0003"/>`,
};

// Pattern shapes (100 x 100); colour comes from the svg around them.
const SHAPES={
  circle:'<circle cx="50" cy="50" r="46"/>',
  square:'<path d="M10 10h80v80H10z" stroke-width="8" stroke-linejoin="round"/>',
  triangle:'<path d="M50 10L92 88H8z" stroke-width="8" stroke-linejoin="round"/>',
  star:'<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z" stroke-width="5" stroke-linejoin="round"/>',
  heart:'<path d="M50 90C8 60 2 40 8 26 16 8 40 8 50 28 60 8 84 8 92 26 98 40 92 60 50 90z"/>',
  diamond:'<path d="M50 6L84 50 50 94 16 50z" stroke-width="6" stroke-linejoin="round"/>',
};
