

const TOTAL_DADOS = 5;
const TOTAL_CARAS = 6;

const opciones = [
  "1","2","3","4","5","6","suerte",
  "3x","4x","2_3","corta","larga","yachty"
];

const casillasLlenas = new Set();
let valoresDados = [1, 1, 1, 1, 1];


const btnJugar     = document.getElementById('btn-jugar');
const btnAsignar   = document.getElementById('btn-asignar');
const btnReiniciar = document.getElementById('btn-reiniciar');
const mensajeFin   = document.getElementById('mensaje-fin');
const puntajeFinal = document.getElementById('puntaje-final');


let esperandoAsignar = false;

function actualizarBotonesTurno() {
  btnJugar.disabled   = esperandoAsignar;
  btnAsignar.disabled = !esperandoAsignar;
}

actualizarBotonesTurno();


function lanzarDados() {
  const dados = document.querySelectorAll('.dado');
  dados.forEach((dado, i) => {
    const valorAleatorio = Math.floor(Math.random() * TOTAL_CARAS) + 1;
    valoresDados[i] = valorAleatorio;
    dado.querySelector('img').src = `imagenes/foto${valorAleatorio}.png`;
  });
  esperandoAsignar = true;
  actualizarBotonesTurno();
}

btnJugar.addEventListener('click', lanzarDados);



function contarFrecuencias(dados) {
  const freq = {};
  dados.forEach(v => freq[v] = (freq[v] || 0) + 1);
  return freq;
}

function sumaTotal(dados) {
  return dados.reduce((acc, v) => acc + v, 0);
}

function calcularValorCasilla(casilla, dados) {
  const suma   = sumaTotal(dados);
  const freq   = contarFrecuencias(dados);
  const counts = Object.values(freq);

  switch (casilla) {

    case "1": case "2": case "3":
    case "4": case "5": case "6": {
      const num = parseInt(casilla);
      return (freq[num] || 0) * num;
    }

  
    case "suerte":
      return suma;

    
    case "3x":
      return counts.some(c => c >= 3) ? suma : 0;

    
    case "4x":
      return counts.some(c => c >= 4) ? suma : 0;

    
    case "2_3": {
      const tieneTrio = counts.some(c => c === 3);
      const tienePar  = counts.some(c => c === 2);
      return (tieneTrio && tienePar) ? 25 : 0;
    }

    
    case "corta": {
      const unicos = [...new Set(dados)].sort((a, b) => a - b);
      let maxSec = 1, sec = 1;
      for (let i = 1; i < unicos.length; i++) {
        if (unicos[i] === unicos[i - 1] + 1) {
          sec++;
          if (sec > maxSec) maxSec = sec;
        } else {
          sec = 1;
        }
      }
      return maxSec >= 4 ? 30 : 0;
    }

    
    case "larga": {
      const unicos = [...new Set(dados)].sort((a, b) => a - b);
      if (unicos.length !== 5) return 0;
      let esSecuencia = true;
      for (let i = 1; i < unicos.length; i++) {
        if (unicos[i] !== unicos[i - 1] + 1) { esSecuencia = false; break; }
      }
      return esSecuencia ? 40 : 0;
    }

   
    case "yachty":
      return counts.length === 1 ? 50 : 0;

    default:
      return 0;
  }
}


function asignarValor() {
  const seleccionado = opciones.find(op => {
    const check = document.getElementById(op);
    return check && check.checked;
  });

  if (!seleccionado) {
    alert('Selecciona una casilla antes de asignar.');
    return;
  }

  if (casillasLlenas.has(seleccionado)) {
    alert('Esa casilla ya tiene un valor asignado.');
    document.getElementById(seleccionado).checked = false;
    return;
  }

  const inputValor = document.getElementById('val' + seleccionado);
  const valor = calcularValorCasilla(seleccionado, valoresDados);

  inputValor.value = valor;
  casillasLlenas.add(seleccionado);

  const check = document.getElementById(seleccionado);
  check.checked  = false;
  check.disabled = true;

  calcularTotal();

  esperandoAsignar = false;
  actualizarBotonesTurno();

  verificarFinJuego();
}

btnAsignar.addEventListener('click', asignarValor);


function calcularTotal() {
  let total = 0;
  opciones.forEach(op => {
    const input = document.getElementById('val' + op);
    if (input && input.value !== '') {
      total += Number(input.value);
    }
  });
  document.getElementById('total').value = total;
}


function verificarFinJuego() {
  if (casillasLlenas.size === opciones.length) {
    const total = document.getElementById('total').value;
    puntajeFinal.textContent = total;
    mensajeFin.classList.remove('oculto');
    btnJugar.disabled   = true;
    btnAsignar.disabled = true;
  }
}


function reiniciarJuego() {
  casillasLlenas.clear();

  opciones.forEach(op => {
    const input = document.getElementById('val' + op);
    const check = document.getElementById(op);
    if (input) input.value = '';
    if (check) {
      check.checked  = false;
      check.disabled = false;
    }
  });

  document.getElementById('total').value = '';

  valoresDados = [1, 1, 1, 1, 1];
  document.querySelectorAll('.dado img').forEach(img => {
    img.src = 'imagenes/foto1.png';
  });

  mensajeFin.classList.add('oculto');
  esperandoAsignar = false;
  actualizarBotonesTurno();
}

btnReiniciar.addEventListener('click', () => {
  if (confirm('¿Seguro que quieres reiniciar el juego?')) {
    reiniciarJuego();
  }
});
