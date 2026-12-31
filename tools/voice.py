# Makes voice.mp3 and voice.json. See the readme for the order to run these in.
import multiprocessing as mp,json,sys,numpy as np,lameenc,wave,os,glob
from piper_tts import PiperVoice,SynthesisConfig
HERE=os.path.dirname(os.path.abspath(sys.argv[0]));WORK=HERE+'/work/';APP=HERE+'/../'
m=glob.glob(WORK+'en_GB-cori-high/**/*.onnx',recursive=True)[0]
SR=22050
def init(q):
  global v; os.sched_setaffinity(0,{q.get()}); v=PiperVoice.load(m,include_alignments=True)
L={}  # key:(text,scale,say)
def add(k,t,s=1.15,say=None): L[k]=(t,s,say or t)
ph=dict(a='æ',b='bə',c='k',d='də',e='ɛ',f='fff',g='ɡə',h='hh',i='ɪ',j='dʒə',k='k',l='lll',m='mmm',n='nnn',o='ɒ',p='p',q='kw',r='ɹɹə',s='sss',t='t',u='ʌ',v='vvv',w='wə',x='ks',y='jə',z='zzz')
SND=dict(a='at 0 1 .42',b='bus 0 1 v',c='cat 0 1 b',d='dog 0 1 v',e='egg 0 1 .4',f='fish 0 1 .6',g='got 0 1 v',h='hat 0 1 b',i='it 0 1 .36',j='jam 0 1 v',k='kit 0 1 b',l='leg 0 1 .6',m='mum 0 1 .65',n='net 0 1 .65',o='odd 0 1 .4',p='pen 0 1 b',q='quick 0 2 v',r='red 0 1 .55',s='sun 0 1 .65',t='ten 0 1 b',u='up 0 1 .38',v='van 0 1 .55',w='web 0 1 v',x='box 2 4 b',y='yes 0 1 v',z='zip 0 1 .6')
for k in SND: add('s_'+k,k,1.6,k)
names=dict(zip('abcdefghijklmnopqrstuvwxyz','eɪ biː siː diː iː ɛf dʒiː eɪtʃ aɪ dʒeɪ keɪ ɛl ɛm ɛn əʊ piː kjuː ɑː ɛs tiː juː viː dˈʌbəljˌuː ɛks waɪ zɛd'.split()))
for k,p in names.items(): add('l_'+k,f'[[{p}]].',1.25,k)
W='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
nums=W+['twenty '+x for x in W[1:10]]+['thirty']
for i,n in enumerate(nums): add('n%d'%i,n+'.',1.2)
words='cat dog pig sun bed hat bus cup bug fox jam web van pen'.split()
for w in words: add('w_'+w,w+'.',1.25); add('slow_'+w,w+'.',3.0,w)
P=dict(dotletter='Dot all the letters that match!',dotnumber='Dot every number',traceletter='Trace the letter',tracenumber='Trace the number',find='Find number',build='Tap the blocks to make',next='Which number comes next?',match='Find the pairs!',slide='Slide your finger along. Say the sounds!',which='What word is it? Tap the picture.',cut='Cut along the line!',cutout='Cut all the way around!',yes1='Well done!',yes2='You did it!',yes3='Brilliant!',yes4='Hooray!',again='Have another look.',makes='makes',and_='and',says='says',hello='Hello! What shall we play?',blocks='You have this many blocks:',thatis='That is',join='Join the dots! Follow the numbers.',puzzle='Put the pieces in the right place!',snap='When the two cards are the same, tap the big button!',snapped='Snap!',stickers='Make a picture! Drag the stickers onto the page.',pattern='What comes next?',**{'p_'+w:w for w in 'circle square triangle star heart diamond'.split()},maze='Can you get through the maze?',spot='Look at the two pictures. Find the differences! There are')
for k,t in P.items(): add(k,t,1.1)
def carrier(w,scale):
  ch=list(v.synthesize(f'The next word is, {w}, okay.',SynthesisConfig(length_scale=scale,noise_scale=.35,noise_w_scale=.3),include_alignments=True))
  a=np.concatenate([c.audio_float_array for c in ch]);al=[];p=0
  for c in ch:
    for q in c.phoneme_alignments: al.append((q.phoneme,p,p+q.num_samples));p+=q.num_samples
  assert abs(p-len(a))<400,(p,len(a))
  cm=[i for i,q in enumerate(al) if q[0]==','];seg=[q for q in al[cm[0]+1:cm[1]] if q[0] not in ' _']
  # merge stress/length marks into neighbours
  o=[]
  for q in seg:
    if q[0] in 'ˈˌ': st=q[1];continue
    if q[0] in 'ː\u0361' and o: o[-1]=(o[-1][0]+q[0],o[-1][1],q[2]);continue
    if o and o[-1][0]=='d' and q[0]=='ʒ': o[-1]=('dʒ',o[-1][1],q[2]);continue
    o.append(q)
  return a,o
def stretch(a,T):
  n=int(T*SR);W=int(.05*SR);H=W//2
  c=a[int(len(a)*.2):int(len(a)*.85)]
  if len(c)<W*2: c=a
  win=np.hanning(W);y=np.zeros(n+W);z=np.zeros(n+W);S=int(.012*SR);prev=None
  span=len(c)-W-S-1
  if span<=2: return a
  for j,o in enumerate(range(0,n,H)):
    t=o/n*2;pos=int((t if t<1 else 2-t)*span) if n>span else o
    if prev is not None:
      tgt=c[prev+H:prev+H+H] if prev+W<=len(c) else c[prev:prev+H]
      best=max(range(0,S,2),key=lambda d:float(np.dot(tgt,c[pos+d:pos+d+len(tgt)])));pos+=best
    y[o:o+W]+=c[pos:pos+W]*win;z[o:o+W]+=win;prev=pos
  return (y/np.maximum(z,.1))[:n]
def clip(k,s):
  V=dict(a='cat',e='bed',i='pig',o='dog',u='cup')
  if k[:2]=='s_' and k[2:] in V:
    a,o=R['slow_'+V[k[2:]]];b,e=o[0][2],o[1][2];n=e-b;x=a[b+int(n*.22):b+int(n*.82)];info[k]=[round(n/SR,2)]
    return x[:int(.5*SR)] if len(x)>.34*SR else stretch(x,.4)
  if k[:2]=='s_':
    w,i,j,mode=SND[k[2:]].split();a,o=R[k];i,j=int(i),int(j);b,e=o[i][1],o[j-1][2]
    if mode=='v': e+=int(.10*SR)
    if mode=='b': e+=int(.012*SR)
    info[k]=[q[0] for q in o];x=a[b:e]
    return stretch(x,float(mode)) if mode[0]=='.' else x
  w=k.split('_')[1];a,o=R[k];info[k]=[q[0] for q in o]
  return a[o[0][1]-int(.03*SR):o[-1][2]+int(.13*SR)]
info={}
def job(k):
  t,s,say=L[k]
  if k[:2]=='s_': return k,carrier(SND[k[2:]].split()[0],1.5)
  if k[:2]=='w_' or k[:5]=='slow_': return k,carrier(k.split('_')[1],2.5 if k[0]=='s' else 1.2)
  a=np.concatenate([c.audio_float_array for c in v.synthesize(t,SynthesisConfig(length_scale=s,noise_scale=.4,noise_w_scale=.4))])
  return k,a
import pickle
PK=WORK+'raw.pkl'
R=pickle.load(open(PK,'rb')) if os.path.exists(PK) else {}
miss=[k for k in L if k not in R]
if miss:
  q=mp.Queue()
  for c in range(4): q.put(c)
  with mp.Pool(4,init,(q,)) as p: R.update(p.imap_unordered(job,miss))
  pickle.dump(R,open(PK,'wb'))
for i,sc,au,o in pickle.load(open(WORK+'nums.pkl','rb')):  # clearer takes of the numbers
  if i>1 and sc=={5:1.4,9:1.55}.get(i,1.25): R['n%d'%i]=au
for w,q,a in pickle.load(open(WORK+'shapes.pkl','rb')):
  if q==1.25: R['p_'+w]=a
R['snapped']=next(a for w,q,a in pickle.load(open(WORK+'extra.pkl','rb')) if w=='snap' and q==1.25)
out=[];idx={};pos=0;gap=np.zeros(int(SR*.25));raw={}
for k,(t,s,say) in L.items():
  a=clip(k,s) if isinstance(R[k],tuple) else R[k]
  th=max(.012,np.abs(a).max()*.03); nz=np.where(np.abs(a)>th)[0]
  if len(nz)==0: print('SILENT',k,info.get(k),[(q[0],int(q[1]),int(q[2])) for q in R[k][1]]);nz=[0,len(a)-1]
  a=a[max(0,nz[0]-int(.02*SR)):nz[-1]+int(.06*SR)]
  a=a/np.sqrt(np.mean(a**2))*.12; a=np.clip(a,-.97,.97)
  f=int(.012*SR); a[:f]*=np.linspace(0,1,f); a[-f:]*=np.linspace(1,0,f)
  idx[k]=[round((pos)/SR,3),round(len(a)/SR,3),say.rstrip('.')]; raw[k]=a
  out+=[a,gap]; pos+=len(a)+len(gap)
x=(np.concatenate(out)*32767).astype('<i2')
e=lameenc.Encoder();e.set_bit_rate(48);e.set_in_sample_rate(SR);e.set_channels(1);e.set_quality(2)
app=APP
open(app+'voice.mp3','wb').write(e.encode(x.tobytes())+e.flush())
json.dump(idx,open(app+'voice.json','w'),ensure_ascii=False)
w=wave.open(WORK+'all.wav','wb');w.setparams((1,2,SR,0,'NONE',''));w.writeframes(x.tobytes());w.close()
print(pos/SR,'s',os.path.getsize(app+'voice.mp3'))
for k in idx:
  if k[:2]in('s_','sl'):
    a=raw[k];F=np.abs(np.fft.rfft(a));fr=np.fft.rfftfreq(len(a),1/SR);print(k,*info.get(k,[]),idx[k][1],'centroid',int((F*fr).sum()/F.sum()),end=' | ')
