/* Solo para la vista previa: datos de muestra y nada de lo que se haga aquí se guarda en la base */
{const real=llama,J=(o)=>new Response(JSON.stringify(o),{status:200,headers:{'Content-Type':'application/json'}});let T=null,abre=Date.now()+612000;
const muestra=d=>{const{ahora}=d;d.abre=new Date(Date.parse(ahora)+abre-Date.now()).toISOString();d.abreSola=true;d.cambios=d.cambios||'Aquí va tu regla de cambios: cuántos días, en qué condición y quién paga el envío.';
 (d.productos||[]).forEach((p,k)=>{const f=p.f||{},c=/hoodie|cami|su[eé]ter/i.test(p.c)?['Pecho','Largo','Manga']:['Cintura','Largo','Ruedo'];p.f={tela:f.tela||'Aquí va la tela.',queda:f.queda||'Aquí va cómo queda y qué talla lleva quien sale en la foto.',lava:f.lava||'Aquí va cómo se lava.',medidas:f.medidas||{c,f:Object.fromEntries(p.t.map(t=>[t.t,['00','00','00']]))}};if(k==0&&p.t.length>1)p.t[p.t.length-1].q=0});return d};
llama=async(ruta,o={})=>{const p=o.cuerpo&&o.cuerpo.p;
 if(ruta.endsWith('/tienda')){const x=await real(ruta,o);if(!x.ok)return x;const d=await x.json();if(!d.ahora)return J(d);if(!o.cuerpo.p_clave){d.abierta=false;delete d.productos}T=muestra(d);return J(T)}
 if(ruta.endsWith('/espera')||ruta.endsWith('/apuntar'))return J({ok:true});
 if(ruta.endsWith('/pedir')){const it=p.items.map(i=>{const q=T.productos.find(x=>x.id==i.id);return{nombre:q.n,talla:i.t,cantidad:i.q,precio:q.p}}),s=it.reduce((a,i)=>a+i.precio*i.cantidad,0),z=T.envios.find(e=>e[0]==p.zona),e=z?z[1]:null;return J({numero:0,creado:new Date().toISOString(),subtotal:s,envio:e,total:s+(e||0),nombre:p.nombre,telefono:p.telefono,direccion:p.direccion,zona:p.zona,pago:p.pago,pedido_items:it})}
 throw Error('vista')};
const b=document.createElement('div');b.id='vp';b.innerHTML='<span></span><button></button>';const tx=b.firstChild,bt=b.lastChild;let que='';
/* la espera real dura días: aquí se dice cuánto falta para el botón y se puede saltar */
const mira=()=>{const C=document.body.classList.contains('cerrada'),f=C&&fin!=null?Math.ceil((fin-ahora())/1000)-600:0,q=C?(f>0?'falta':'nada'):'dentro';tx.textContent=f>0?`El botón de la clave sale en ${f} s`:'Vista previa. Nada se guarda.';if(q!=que){que=q;bt.hidden=q=='nada';bt.textContent=q=='falta'?'Verlo ya':'Volver al contador'}};
bt.onclick=()=>{if(que=='falta'){fin=ahora()+600000;abre=Date.now()+600000;cuenta();mira();return}try{sessionStorage.removeItem('dlv_clave');sessionStorage.removeItem('dlv_tienda');localStorage.removeItem('dlv_tienda')}catch(e){}location.replace(location.pathname)};
document.body.append(b);addEventListener('load',()=>{mira();setInterval(mira,250)})}
