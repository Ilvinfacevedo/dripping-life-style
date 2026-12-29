/* el panel no se deja abrir dentro de otra página: así nadie puede taparlo y robar toques */
if(top!==self){document.documentElement.replaceChildren();throw Error('marco')}
