/* Conexión con la base y el ticket. Lo usan la tienda y el panel.
   La llave de aquí es pública a propósito: los permisos los pone la base. */
const URLB='https://xjvplqbobgrpmrsshrjg.supabase.co',LLAVE='sb_publishable_n_DZPXB8sd0A_i4YO5sLDA_c0YIBYbn';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rd=n=>'RD$ '+Number(n).toLocaleString('en-US');
const enlace=u=>/^https:\/\/[^\s]+$/i.test(u||'')?u:'';
const COLORES={Negro:'#141414',Blanco:'#ffffff',Crema:'#f3ead9',Gris:'#b4b5b1',Rosa:'#e8c4d2',Rojo:'#8a1f1f',Vino:'#5d1826',Naranja:'#d9803f',Amarillo:'#e8c95a',Verde:'#56704c',Azul:'#27447a',Denim:'#8db0d2',Morado:'#6d5288',Marrón:'#6b4a33',Arena:'#d6bfa2'};
const claro=h=>{const n=parseInt((h||'#ffffff').slice(1),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>140};
const num4=n=>String(n).padStart(4,'0');
const fechaRD=(f,o)=>new Date(f).toLocaleString('es-DO',{timeZone:'America/Santo_Domingo',...o});
function telWa(t){const d=String(t||'').replace(/\D/g,'');return d.length==10?'1'+d:d}
async function llama(ruta,{metodo='GET',cuerpo,token,cabeza={}}={}){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);
 try{return await fetch(URLB+ruta,{method:metodo,signal:c.signal,headers:{apikey:LLAVE,...(token?{Authorization:'Bearer '+token}:{}),...(cuerpo instanceof Blob?{}:{'Content-Type':'application/json'}),...cabeza},body:cuerpo===undefined?undefined:cuerpo instanceof Blob?cuerpo:JSON.stringify(cuerpo)})}finally{clearTimeout(t)}}
function ticketTexto(p){return `Pedido ${num4(p.numero)}\n\n${p.pedido_items.map(i=>`${i.cantidad} x ${i.nombre}, talla ${i.talla}: ${rd(i.precio*i.cantidad)}`).join('\n')}\n\nPrendas: ${rd(p.subtotal)}\nEnvío (${p.zona}): ${p.envio==null?'por cotizar':rd(p.envio)}\nTotal${p.envio==null?' sin envío':''}: ${rd(p.total)}\n\nNombre: ${p.nombre}\nTeléfono: ${p.telefono}\nDirección: ${p.direccion}\nPago: ${p.pago}`}
function ticketHTML(p){return `<article class="tk" aria-label="Pedido ${num4(p.numero)}"><div class="tk-m" aria-hidden="true">Dripping</div><h3>Pedido ${num4(p.numero)}</h3><p class="tk-f">${esc(fechaRD(p.creado,{day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'}))}</p>
<table><thead><tr><th>Prenda</th><th>Talla</th><th>Cant.</th><th>Precio</th></tr></thead><tbody>${p.pedido_items.map(i=>`<tr><td>${esc(i.nombre)}</td><td>${esc(i.talla)}</td><td>${i.cantidad}</td><td>${rd(i.precio*i.cantidad)}</td></tr>`).join('')}</tbody></table>
<dl class="tk-s"><div><dt>Prendas</dt><dd>${rd(p.subtotal)}</dd></div><div><dt>Envío</dt><dd>${p.envio==null?'Por cotizar':rd(p.envio)}</dd></div><div class="tk-t"><dt>Total${p.envio==null?' sin envío':''}</dt><dd>${rd(p.total)}</dd></div></dl>
<dl class="tk-c"><div><dt>Cliente</dt><dd>${esc(p.nombre)}</dd></div><div><dt>Teléfono</dt><dd>${esc(p.telefono)}</dd></div><div><dt>Dirección</dt><dd>${esc(p.direccion)}</dd></div><div><dt>Zona</dt><dd>${esc(p.zona)}</dd></div><div><dt>Pago</dt><dd>${esc(p.pago)}</dd></div></dl></article>`}
