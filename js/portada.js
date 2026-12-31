/* Textos y foto de la portada desde la última visita, para que no cambien a la vista */
if(YA){var q=function(x){return document.querySelector(x)};q('.hero h1').textContent=YA.titulo||'';q('.hero p').textContent=YA.frase||'';q('#vd').textContent=YA.boton||'Ver';if(/^https:\/\//.test(YA.portada||''))q('.hero .ft').src=YA.portada}
/* la foto de portada aparece suave cuando ya bajó completa; antes se ve su esqueleto */
(function(){var f=document.querySelector('.hero .ft'),v=function(){f.classList.add('v')};if(f.complete&&f.naturalWidth)v();else{f.addEventListener('load',v);f.addEventListener('error',v)}})();
