/* Corre antes de pintar nada: si ya estaba dentro, la pantalla de espera ni aparece. Si no, espera la respuesta del servidor */
var YA=null;if(location.hash!='#cerrada')try{YA=JSON.parse(sessionStorage.getItem('dl_clave')&&sessionStorage.getItem('dl_tienda')||localStorage.getItem('dl_tienda'))}catch(e){}
if(YA&&YA.productos)document.body.className=/^#prenda-/.test(location.hash)?'pv':'';else YA=null;
