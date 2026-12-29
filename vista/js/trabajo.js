/* Freno contra robots: antes de aceptar un pedido, el servidor pide resolver una cuenta (SHA-256 que empiece en 17 ceros).
   Un cliente la resuelve en segundo plano sin notarlo; mandar miles de pedidos falsos sale caro. */
const K256=(()=>{const k=[],p=[];for(let n=2;k.length<64;n++){if(p.some(q=>n%q==0))continue;p.push(n);const c=Math.cbrt(n);k.push((c-Math.floor(c))*4294967296|0)}return new Int32Array(k)})();
function bloque(h,m,d){const w=bloque.w;for(let i=0;i<16;i++)w[i]=m[d+i*4]<<24|m[d+i*4+1]<<16|m[d+i*4+2]<<8|m[d+i*4+3];
 for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=w[i-16]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+w[i-7]+((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10)|0}
 let a=h[0],b=h[1],c=h[2],e=h[4],f=h[5],g=h[6],j=h[7],dd=h[3];
 for(let i=0;i<64;i++){const t=j+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+K256[i]+w[i]|0,u=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b^a&c^b&c)|0;j=g;g=f;f=e;e=dd+t|0;dd=c;c=b;b=a;a=t+u|0}
 h[0]=h[0]+a|0;h[1]=h[1]+b|0;h[2]=h[2]+c|0;h[3]=h[3]+dd|0;h[4]=h[4]+e|0;h[5]=h[5]+f|0;h[6]=h[6]+g|0;h[7]=h[7]+j|0}
bloque.w=new Int32Array(64);
function resuelve(id,ts){const pre=id+':'+ts+':',m=new Uint8Array(128),h=new Int32Array(8),I=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];for(let i=0;i<pre.length;i++)m[i]=pre.charCodeAt(i);
 for(let n=0;;n++){const s=String(n);let l=pre.length;for(let i=0;i<s.length;i++)m[l++]=s.charCodeAt(i);m.fill(0,l);m[l]=128;const e=l<56?64:128;m[e-2]=l*8>>8;m[e-1]=l*8&255;h.set(I);bloque(h,m,0);if(e>64)bloque(h,m,64);if(!(h[0]&0xffff8000))return n}}
if(typeof document=='undefined')onmessage=e=>postMessage({ts:e.data.ts,n:resuelve(e.data.id,e.data.ts)});
