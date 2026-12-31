# Speech recognition over every clip, to catch words that came out wrong.
import json,wave,numpy as np,sherpa_onnx as s,glob,os,sys
from multiprocessing import Pool
R=os.path.dirname(os.path.abspath(__file__));d=glob.glob(R+'/work/asr/**/base.en-tokens.txt',recursive=True)[0][:-10]
SR=22050
def load():
  global x,I
  w=wave.open(R+'/work/all.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.;I=json.load(open(R+'/../voice.json'))
def init():
  global r; r=s.OfflineRecognizer.from_whisper(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.int8.onnx',tokens=d+'tokens.txt',num_threads=1)
def f(k):
  o,l,t=I[k];p=np.zeros(SR//2);a=np.concatenate([p,x[int(o*SR):int((o+l)*SR)],p]).astype('float32')
  z=r.create_stream();z.accept_waveform(SR,a);r.decode_stream(z);return k,t,z.result.text.strip()
if __name__=='__main__':
  load()
  with Pool(max(1,min(4,os.cpu_count()-1)),init) as p:
    for k,t,g in p.imap(f,[k for k in I if k[:2]!='l_']): print(f'{k}: {t} -> {g}',end=' | ')
