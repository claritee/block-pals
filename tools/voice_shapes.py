exec(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/voice_numbers.py').read().split("def job(a)")[0])
import listen as asr,pickle
def job(a):
  w,sc=a;au,o=carrier(w,sc);return w,sc,au[max(0,int(o[0][1]-.03*SR)):int(o[-1][2]+.12*SR)]
if __name__=='__main__':
  q=mp.Queue();[q.put(c) for c in range(4)]
  with mp.Pool(4,init,(q,)) as p:R=p.map(job,[(w,s) for w in('circle','square','triangle','star','heart','diamond') for s in(1.25,1.4)],chunksize=1)
  asr.init();pickle.dump(R,open(WORK+'shapes.pkl','wb'))
  for w,s,a in R:
    p=np.zeros(11025);z=asr.r.create_stream();z.accept_waveform(22050,np.concatenate([p,a,p]).astype('float32'));asr.r.decode_stream(z);print(w,s,z.result.text)
