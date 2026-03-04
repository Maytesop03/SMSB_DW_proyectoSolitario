
/* Las dos únicas cartas que son .png en vez de .jpg */
const EXT_PNG = new Set(['4-d','10-t']);

/*Definir como seran las cartas */
const baraja = ['e', 'c', 'd', 't'];
const rojos  = ['c', 'd'];
const valores = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

let mazo, descarte, pilas, columnas, seleccion, contador, historial;

function imgCarta(carta) {
    const nombre = `${carta.valor}-${carta.palo}`;
    const ext = EXT_PNG.has(nombre) ? 'png' : 'jpg';
    return `${CARPETA}${nombre}.${ext}`;
}

function nuevaPartida () {
mazo = [];
for (const p of baraja) {
    for (const v of valores) {
        mazo.push({palo: p, valor: v, visible: false});
    }
}
/*Barajear*/
        for (let i = mazo.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1)); /*Esto nos ayuda a barajear ls cartas al azar*/
            [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
        }
   
        descarte =[];
        pilas = [[], [], [], []];
        columnas = [[], [], [], [], [], [], []];
        seleccion = null;
        contador = 0;
        historial = [];

        /* Aqui se reparten las columnas*/
        for (let c = 0; c < 7; c++){
            for (let f = 0; f <= c; f++){
         const carta = mazo.pop();
        if (f === c) carta.visible = true;
        columnas[c].push(carta);
    }
   }
        document.getElementById('mensaje').textContent = '';
        dibujar();
}

/*Guardar Partida*/
function guardarPartida() {
    historial.push(JSON.parse(JSON.stringify({mazo, descarte, pilas, columnas, seleccion, contador})));
if (historial.length > 50) historial.shift();
}

function devMov(){
    if (historial.length === 0) return;
    const previo = historial.pop();
    mazo = previo.mazo;
    descarte = previo.descarte;
    pilas = previo.pilas;
    columnas = previo.columnas;
    contador = previo.contador;
    seleccion = null;
    dibujar();
}

/*Robar Carta*/
function robarCarta() {
guardarPartida();
if (mazo.length === 0) {
    if (descarte.length === 0) return;
    mazo = descarte.reverse();
    descarte = [];
    for (const carta of mazo) carta.visible = false;
   contador = Math.max(0, contador - 100);
} else {
    const carta = mazo.pop();
    carta.visible = true;
    descarte.push(carta);
}
dibujar();

}

function seleccionarDescarte(){
    if (descarte.length === 0) return;
    if (seleccion && seleccion.origen === 'descarte') {
        seleccion = null;
    } else {
        if (intentoMover('columna', -1, -1, true)) return;
        seleccion = {origen: 'descarte', qColumna: -1, qCarta:-1};
    }
    dibujar();
}

function seleccionar(origen, qColumna, qCarta){
    if (intentoMover(origen, qColumna, qCarta)) return;
    seleccion = {origen: origen, qCarta: qCarta, qColumna: qColumna};
    dibujar();
}

function cartasMover(){
    if(!seleccion) return null;
    if (seleccion.origen === 'descarte')
        return descarte.length > 0 ? [descarte[descarte.length -1]]: null;
    if (seleccion.origen === 'columna')
        return columnas[seleccion.qColumna].slice(seleccion.qCarta); 
    return null;
}

function quitarSeleccion(){
    if (!seleccion) return;
    if (seleccion.origen === 'descarte') {
        descarte.pop();
    } else if (seleccion.origen === 'columna') {
        columnas[seleccion.qColumna] = columnas[seleccion.qColumna].slice(0, seleccion.qCarta);
        const col = columnas [seleccion.qColumna];
        if (col.length > 0 && !col[col.length - 1].visible)
            col[col.length - 1].visible = true;
    }
}

function coloresAlternos(p1, p2){
    const esRojo = p => rojos.includes(p);
    return esRojo(p1) !== esRojo(p2);
}

function valorAnterior(v1, v2){
    return valores.indexOf(v1) === valores.indexOf(v2) - 1;
}

function valorSiguiente(v1, v2){
    return valores.indexOf(v1) === valores.indexOf(v2) + 1;
}


function intentoMover(origenDestino, columnaDestino){
if (!seleccion) return false;
const cartaMover = cartasMover();
if (!cartaMover || cartaMover.length === 0) return false;
const primera = cartaMover[0];
if (origenDestino === 'columna') {
    if (seleccion.origen === 'columna' && seleccion.qColumna === columnaDestino) {
        seleccion = null; dibujar(); return false;
 }

 const col = columnas[columnaDestino];
 const destino = col.length > 0 ? col[col.length - 1]: null;
 let valido = false;

 if (!destino && primera.valor === 'K' )valido = true;
 if (destino && destino.visible && coloresAlternos(primera.palo, destino.palo) && valorAnterior(primera.valor, destino.valor)) valido =  true;


if (valido){
    guardarPartida();
    quitarSeleccion();
    columnas[columnaDestino].push(...cartaMover);
    contador += 5;
    seleccion = null; 
    dibujar();
     return true;
}
}

seleccion = null;
dibujar();
return true;

}

function soltarEnPila(idx){
    if(!seleccion) return;
    const cartaMover = cartasMover();
    if (!cartaMover || cartaMover.length !== 1) {
        seleccion = null;
         dibujar();
          return;
    }
    const carta = cartaMover[0];
    const pila = pilas[idx];
    const arriba = pila.length > 0 ? pila[pila.length - 1] : null;
    let valido = false;

    if(!arriba && carta.valor === 'A') valido = true;
    if(arriba && carta.palo === arriba.palo && valorSiguiente(carta.valor, arriba.valor)) valido =  true;

    if(valido){
        guardarPartida();
        quitarSeleccion();
        pilas[idx].push(carta);
        contador += 15;
        seleccion = null; 
        dibujar();
        verificarVictoria();
    } else {
        seleccion = null;
        dibujar();
    }
}


function dibujar(){
    document.getElementById('contadorValor').textContent = contador;
    //dibujar mazo
    const elMazo =  document.getElementById('mazo');
    elMazo.innerHTML = '';
    elMazo.className =  '';
    if (mazo.length === 0 && descarte.length === 0) {
        elMazo.classList.add('mazo-vacio');
        elMazo.textContent = 'X';
    }else if (mazo.length === 0){
        elMazo.classList.add('mazo-vacio');
        elMazo.textContent = '↩';
    }else{
        elMazo.innerHTML = `<img class="carta-img" src="${IMG_DORSO}" alt="dorso">`;
    }

    const elDescarte = document.getElementById('descarte-arriba');
    elDescarte.innerHTML = '';
    elDescarte.className = 'hueco-desc';
    if (descarte.length > 0) {
        const carta = descarte[descarte.length - 1];
        const esSel = seleccion && seleccion.origen === 'descarte';
        elDescarte.classList.add('carta');
        if(esSel) elDescarte.classList.add('seleccionada');
        elDescarte.innerHTML = `<img class="carta-img" src="${imgCarta(carta)}" alt="${carta.valor} de ${carta.palo}">`;
        elDescarte.onclick = seleccionarDescarte;
    } else {
        elDescarte.onclick = null;
    }
    const paloSim = {e: '♠', c: '♥', d: '♦', t: '♣'};
    const palosOrden = ['c', 'd', 't', 'e'];
    for (let i = 0; i < 4; i++){
        const elPila = document.getElementById('f' + i);
        const pila = pilas[i];
        elPila.innerHTML = '';
        if (pila.length > 0){
            const arriba = pila[pila.length - 1];
            elPila.innerHTML = `<img class="carta-img" src="${imgCarta(arriba)}" alt="${arriba.valor}-${arriba.palo}">`;
        }else{
            elPila.innerHTML = `<span class="palo-signo">${paloSim[palosOrden[i]]}</span>`;
        }
    }

    const tablero = document.getElementById('tablero');
    tablero.innerHTML = '';

    for (let c = 0; c < 7; c++){
        const columna = columnas[c];
        const divColumna =  document.createElement('div');
        divColumna.className ='columna';

        if (columna.length === 0){
            const hueco = document.createElement('div');
            hueco.className = 'hueco-columna';
            hueco.onclick = () =>{
                if(seleccion) intentoMover('columna', c);
            };
            divColumna.appendChild(hueco);
        }
        for (let i = 0; i < columna.length; i++){
            const carta = columna[i];
            const esSel = seleccion && seleccion.origen === 'columna' && seleccion.qColumna === c && i >= seleccion.qCarta;

            const div = document.createElement('div');
            div.className = 'carta';
            if (esSel) div.classList.add('seleccionada');
            if (!carta.visible) div.classList.add('carta-dorso');
            div.style.top = (i * 28) + 'px';

            if (carta.visible){
                div.innerHTML = `<img class="carta-img" src="${imgCarta(carta)}" alt="${carta.valor}-${carta.palo}">`;
                div.onclick = (function(col, idx) {
                    return function(){
                        if (seleccion){
                            intentoMover('columna', col);
                        }else {
                            seleccionar('columna', col, idx);
                        }
                    };
                })(c, i);
            }else{
                div.innerHTML = `<img class="carta-img" src="${IMG_DORSO}" alt="dorso">`;
            }
            divColumna.appendChild(div);
        }
        tablero.appendChild(divColumna);
    }
}

function verificarVictoria(){
    if(pilas.every(p => p.length === 13)){
        document.getElementById('mensaje').textContent = '¡Felicidades, has ganado!';
    }
}

window.onload = nuevaPartida;

