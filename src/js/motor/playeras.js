/*
==========================================================
MOTOR DE PLAYERAS
==========================================================

Este módulo controla solamente la representación
visual de la playera.

IMPORTANTE:

- No analiza diseños.
- No decide si un estampado "merece" color.
- No usa porcentajeClaro.
- No usa aptoPlayeraColor.
- No depende de cobertura espacial.

La decisión futura:

    presentacion.playeraColor

será realizada por el Panel Admin.

Mientras tanto, el catálogo utiliza las reglas
visuales del tema.

==========================================================
*/


const REGLAS_DEFAULT = {

  playeras: {

    normal: [
      'rosa',
      'blanco',
      'azul'
    ],

    estampadoClaro: [
      'negro',
      'azul'
    ]

  }

};


/*
==========================================================
ARCHIVOS DE PLAYERA
==========================================================
*/

const ARCHIVOS_PLAYERA = {

  frente:
    './hero/playeras/playera-frente.webp',

  espalda:
    './hero/playeras/playera-espalda.webp'

};


/*
==========================================================
NOTA

Las rutas se resuelven desde la raíz publicada del sitio. Usa ./hero
para que también funcionen cuando GitHub Pages publique el repositorio
bajo una ruta como /catalogo/.
==========================================================
*/


const ARCHIVOS_PLAYERA_REAL = {

  frente:
    './hero/playeras/playera-frente.webp',

  espalda:
    './hero/playeras/playera-espalda.webp'

};


export function obtenerMascaraPlayera(archivo) {
  const rutaAbsoluta =
    new URL(archivo, document.baseURI).href;

  return `url("${rutaAbsoluta}")`;
}


/*
==========================================================
OBTENER REGLAS DEL TEMA
==========================================================
*/

function obtenerReglasTema(
  configuracion
) {

  const nombreTema =
    configuracion?.home?.tema ||
    'default';


  const temas =
    configuracion?.temas ||
    {};


  return (
    temas[nombreTema] ||
    REGLAS_DEFAULT
  );

}


/*
==========================================================
COLOR COMPATIBLE CON EL FONDO
==========================================================
*/

function colorEsCompatible(
  colorPlayera,
  fondoTarjeta
) {

  const playera =
    String(
      colorPlayera || ''
    )
    .trim()
    .toLowerCase();


  const fondo =
    String(
      fondoTarjeta || ''
    )
    .trim()
    .toLowerCase();


  if (!fondo) {

    return true;

  }

  return !fondo.startsWith('#') || playera !== fondo;

}


/*
==========================================================
OBTENER COLOR DE PLAYERA
==========================================================
*/

function obtenerColorPlayeraTema({

  configuracion,

  estampadoClaro = false,

  fondoTarjeta = '',

  indice = 0

} = {}) {

  const reglas =
    obtenerReglasTema(
      configuracion
    );


  const grupo =
    estampadoClaro
      ? (
        Array.isArray(reglas?.playeras?.contraste) &&
        reglas.playeras.contraste.length
          ? reglas.playeras.contraste
          : reglas?.playeras?.estampadoClaro
      )
      : reglas?.playeras?.normal;


  const porFondo =
    reglas?.playeras?.porFondo?.[
      String(fondoTarjeta || '').trim().toLowerCase()
    ];

  const candidatos =
    Array.isArray(porFondo) && porFondo.length

      ? porFondo

      : Array.isArray(grupo) &&
    grupo.length

      ? grupo

      : REGLAS_DEFAULT
          .playeras
          .normal;


  const compatibles =
    candidatos.filter(
      candidato =>
        colorEsCompatible(
          candidato,
          fondoTarjeta
        )
    );

  const opciones =
    compatibles.length
      ? compatibles
      : candidatos;

  const indiceNormalizado =
    Number.isInteger(indice) && indice >= 0
      ? indice
      : 0;

  const color =
    opciones[indiceNormalizado % opciones.length];


  return String(
    color || ''
  )
    .trim()
    .toLowerCase();

}


/*
==========================================================
CONFIGURACIÓN DE PLAYERA
==========================================================

Por ahora:

    playeraColor = false
        ↓
    playera normal

    playeraColor = true
        ↓
    color definido por el tema

El Panel Admin futuro podrá enviar:

    presentacion: {
        playeraColor: true
    }

==========================================================
*/

export function obtenerConfiguracionPlayera({

  configuracion,

  estampadoClaro = false,

  fondoTarjeta = '',

  vista = 'front',

  presentacion = null,

  indice = 0,

  colorForzado = null

} = {}) {


  const vistaNormalizada =
    vista === 'back'
      ? 'back'
      : 'front';


  const archivo =
    vistaNormalizada === 'back'

      ? ARCHIVOS_PLAYERA_REAL
          .espalda

      : ARCHIVOS_PLAYERA_REAL
          .frente;


  /*
  --------------------------------------------------------
  DECISIÓN FUTURA DEL PANEL ADMIN
  --------------------------------------------------------
  */

  const playeraColor =
    presentacion?.playeraColor === true;


  /*
  --------------------------------------------------------
  PLAYERA NORMAL
  --------------------------------------------------------
  */

  const coloresContraste =
    reglasDeContraste(configuracion);

  const usarColorContraste =
    estampadoClaro &&
    Array.isArray(coloresContraste) &&
    coloresContraste.length > 0;

  const colorForzadoNormalizado =
    typeof colorForzado === 'string'
      ? colorForzado.trim().toLowerCase()
      : '';

  if (!playeraColor && !usarColorContraste && !colorForzadoNormalizado) {

    return {

      color: 'blanco',

      archivo,

      vista:
        vistaNormalizada

    };

  }


  /*
  --------------------------------------------------------
  PLAYERA DE COLOR
  --------------------------------------------------------

  Solamente aquí interviene el tema.

  El diseño NO se modifica.
  --------------------------------------------------------
  */

  const colorTema =
    obtenerColorPlayeraTema({

      configuracion,

      estampadoClaro,

      fondoTarjeta,

      indice

    });

  const tintesBase = {
      blanco: 'transparent',
      rosa: '#f39bc5',
      azul: '#86c8f2'
    };

  const tinteForzado =
    colorForzadoNormalizado
      ? configuracion?.colores?.[colorForzadoNormalizado] ||
        tintesBase[colorForzadoNormalizado] ||
        (/^#[0-9a-f]{3,8}$/i.test(colorForzadoNormalizado)
          ? colorForzadoNormalizado
          : null)
      : null;

  let color = colorTema;
  let tinte = null;

  if (colorForzadoNormalizado && tinteForzado) {
    color = colorForzadoNormalizado;
    tinte = tinteForzado;
  } else {
    if (colorForzadoNormalizado) {
      console.warn(
        `Color de playera no configurado: "${colorForzado}". Define un HEX o una entrada en "colores".`
      );
    }

    color = colorTema;
    const colorNormalizado = color.trim().toLowerCase();
    tinte =
      tintesBase[colorNormalizado] ||
      configuracion?.colores?.[colorNormalizado] ||
      (/^#[0-9a-f]{3,8}$/i.test(colorNormalizado)
        ? colorNormalizado
        : null);
  }


  return {

    color,

    tinte,

    archivo,

    vista:
      vistaNormalizada

  };

}


function reglasDeContraste(configuracion) {
  const playeras =
    obtenerReglasTema(configuracion)?.playeras;

  return Array.isArray(playeras?.contraste) && playeras.contraste.length
    ? playeras.contraste
    : playeras?.estampadoClaro;
}
