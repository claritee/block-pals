// Every letter and number she traces or reads is drawn from these pen strokes,
// so the shape she sees is the same shape she traces. y: 0 = top, 45 = small-letter height, 100 = line, 140 = tail.
const BOWL_L='C45 49 38 45 28 45C12 45 2 57 2 73S12 100 27 100C41 100 50 88 50 72';
const BOWL_R='M4 72C4 56 14 45 28 45C43 45 54 57 54 73S43 100 28 100C14 100 4 89 4 72';
const STROKES={
0:['M30 0C8 0 2 25 2 50S8 100 30 100 58 75 58 50 52 0 30 0'],1:['M6 20L26 0V100'],
2:['M6 24C8 8 18 0 31 0C46 0 56 10 56 26C56 46 30 66 4 100H58'],
3:['M8 14C14 4 22 0 31 0C45 0 54 9 54 23C54 38 43 46 26 46C46 46 58 56 58 72C58 90 45 100 29 100C17 100 8 95 3 84'],
4:['M38 0L2 66H60','M42 34V100'],5:['M14 0L9 44C16 38 24 36 32 36C48 36 58 50 58 67C58 87 46 100 28 100C16 100 7 95 2 86','M14 0H54'],
6:['M46 2C22 16 4 42 4 70C4 88 14 100 31 100C47 100 58 88 58 72C58 56 47 46 32 46C18 46 8 54 4 68'],7:['M4 0H56L20 100'],
8:['M52 16C48 5 40 0 30 0C17 0 8 9 8 22C8 52 56 44 56 75C56 90 45 100 30 100C15 100 4 90 4 75C4 48 50 48 52 16'],
9:['M54 26C52 9 43 0 30 0C14 0 4 11 4 28C4 45 14 56 29 56C43 56 53 46 54 26V100'],
A:['M34 0L2 100','M34 0L66 100','M14 64H54'],B:['M4 0V100','M4 0H26C58 0 58 46 26 46H4','M26 46C68 46 68 100 26 100H4'],
C:['M66 20C58 6 48 0 36 0C14 0 2 22 2 50S14 100 36 100C48 100 58 94 66 80'],D:['M4 0V100','M4 0H24C78 0 78 100 24 100H4'],
E:['M4 0V100','M4 0H54','M4 48H46','M4 100H54'],F:['M4 0V100','M4 0H54','M4 48H46'],
G:['M66 20C58 6 48 0 36 0C14 0 2 22 2 50S14 100 36 100C54 100 66 86 66 56H40'],H:['M4 0V100','M60 0V100','M4 48H60'],
I:['M20 0V100','M4 0H36','M4 100H36'],J:['M44 0V72C44 90 36 100 23 100C11 100 4 92 2 80'],K:['M4 0V100','M56 0L4 58','M22 39L58 100'],
L:['M4 0V100H54'],M:['M4 0V100','M4 0L40 70L76 0V100'],N:['M4 0V100','M4 0L60 100V0'],
O:['M38 0C14 0 2 24 2 50S14 100 38 100 74 76 74 50 62 0 38 0'],P:['M4 0V100','M4 0H28C64 0 64 52 28 52H4'],
Q:['M38 0C14 0 2 24 2 50S14 100 38 100 74 76 74 50 62 0 38 0','M48 72L76 104'],R:['M4 0V100','M4 0H28C64 0 64 52 28 52H4','M30 52L60 100'],
S:['M56 16C50 5 42 0 30 0C15 0 5 9 5 23C5 54 59 42 59 75C59 91 47 100 31 100C17 100 7 94 2 82'],T:['M34 0V100','M2 0H66'],
U:['M4 0V64C4 88 14 100 32 100S60 88 60 64V0'],V:['M2 0L34 100L66 0'],W:['M2 0L24 100L46 20L68 100L90 0'],X:['M4 0L60 100','M60 0L4 100'],
Y:['M4 0L34 50','M64 0L34 50V100'],Z:['M4 0H58L4 100H60'],
a:['M50 58'+BOWL_L+'V45V100'],b:['M4 0V100',BOWL_R],c:['M48 58C43 49 36 45 28 45C12 45 2 57 2 73S12 100 28 100C36 100 43 96 48 88'],
d:['M50 58'+BOWL_L+'V0V100'],e:['M3 72H50C50 56 42 45 27 45C12 45 2 57 2 73S12 100 28 100C37 100 44 96 49 88'],
f:['M40 6C36 1 32 0 28 0C18 0 14 7 14 18V100','M0 45H34'],g:['M50 58'+BOWL_L+'V45V116C50 132 40 140 26 140C16 140 9 137 4 130'],
h:['M4 0V100','M4 68C8 54 16 45 28 45C41 45 46 54 46 66V100'],i:['M10 45V100','M10 20V21'],
j:['M24 45V120C24 134 18 140 10 140C5 140 2 138 0 136','M24 20V21'],k:['M4 0V100','M42 45L4 78','M17 67L44 100'],l:['M10 0V100'],
m:['M4 45V100','M4 64C8 52 15 45 24 45C34 45 38 52 38 62V100','M38 64C42 52 49 45 58 45C68 45 72 52 72 62V100'],
n:['M4 45V100','M4 68C8 54 16 45 28 45C41 45 46 54 46 66V100'],o:['M28 45C12 45 2 57 2 73S12 100 28 100 54 89 54 73 44 45 28 45'],
p:['M4 45V140',BOWL_R],q:['M50 58'+BOWL_L+'V45V140'],r:['M4 45V100','M4 68C8 54 16 45 32 47'],
s:['M40 56C36 48 30 45 22 45C11 45 4 50 4 58C4 75 43 68 43 86C43 95 34 100 23 100C13 100 5 96 1 88'],
t:['M16 14V84C16 96 22 100 30 100C34 100 37 99 40 97','M0 45H36'],u:['M4 45V78C4 93 11 100 23 100C37 100 46 90 46 76V45V100'],
v:['M2 45L24 100L46 45'],w:['M2 45L18 100L34 55L50 100L66 45'],x:['M4 45L44 100','M44 45L4 100'],y:['M2 45L26 98','M48 45L10 140'],z:['M4 45H42L4 100H44']};

const NS='http://www.w3.org/2000/svg';
function sample(d,step=3){ // points along a pen stroke
  const p=document.createElementNS(NS,'path');p.setAttribute('d',d);
  const L=p.getTotalLength(),n=Math.max(1,Math.round(L/step)),pts=[];
  for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n);pts.push([q.x,q.y])}
  return{d,L,pts};
}
const widths={};
function gwidth(c){return widths[c]??=Math.max(...STROKES[c].flatMap(d=>sample(d,6).pts.map(p=>p[0])))}
function layout(str,gap=24){let x=0;const out=[];for(const c of String(str)){out.push({c,x});x+=gwidth(c)+gap}return{chars:out,w:x-gap}}
// G('23') -> an svg picture of the text. colors: one per character
function G(str,{colors=['currentColor'],sw=13}={}){
  const{chars,w}=layout(str),h=/[a-z]/.test(str)?164:120;
  return`<svg class="g" viewBox="-10 -10 ${w+20} ${h}" aria-hidden="true" fill="none" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${chars.map((o,i)=>`<g transform="translate(${o.x})" stroke="${colors[i%colors.length]}">${STROKES[o.c].map(d=>`<path d="${d}"/>`).join('')}</g>`).join('')}</svg>`;
}
