# several takes of each number, spoken inside a sentence, cut out by the voice model's own timings
import re,os,pickle,multiprocessing as mp
src=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/voice.py').read()
exec(src[:src.index("SND=dict")] if "SND=dict" in src else src)
import numpy as np
exec("def carrier(w,scale):"+src.split("def carrier(w,scale):")[1].split("def stretch")[0])
W='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
N=W+['twenty '+x for x in W[1:10]]+['thirty']
def job(a):
  i,sc=a;au,o=carrier(N[i],sc);b=max(0,int(o[0][1]-.03*SR));e=int(o[-1][2]+.10*SR);return i,sc,au[b:e],[(q[0],int(q[2]-q[1])) for q in o]
if __name__=='__main__':
  q=mp.Queue();[q.put(c) for c in range(4)]
  T=[(i,s) for i in range(31) for s in((1.25,1.4,1.55,1.7) if i in(5,9) else (1.25,1.45))]
  with mp.Pool(4,init,(q,)) as p: R=p.map(job,T,chunksize=2)
  pickle.dump(R,open(WORK+'nums.pkl','wb'))
