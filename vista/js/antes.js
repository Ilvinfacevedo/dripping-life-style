/* Corre antes de pintar nada: si ya estaba dentro, la pantalla de espera ni aparece. Si no, espera la respuesta del servidor */
var YA=null;try{YA=JSON.parse(sessionStorage.getItem('dlv_clave')&&sessionStorage.getItem('dlv_tienda')||localStorage.getItem('dlv_tienda'))}catch(e){}
if(YA&&YA.productos)document.body.className=/^#prenda-/.test(location.hash)?'pv':'';else YA=null;
