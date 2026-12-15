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

Las vistas previas del catálogo muestran playeras blancas por defecto.
Solo `colorForzado`, resuelto para un SKU en el tema activo, aplica tinte.

==========================================================
*/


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
CONFIGURACIÓN DE PLAYERA
==========================================================

La playera permanece blanca salvo que el SKU tenga un color explícito
configurado para el tema activo.

==========================================================
*/
export function obtenerConfiguracionPlayera({

  configuracion,

  vista = 'front',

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


  const colorForzadoNormalizado =
    typeof colorForzado === 'string'
      ? colorForzado.trim().toLowerCase()
      : '';

  if (!colorForzadoNormalizado) {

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

  Este color ya fue validado contra el SKU y el tema activo.

  El diseño NO se modifica.
  --------------------------------------------------------
  */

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

  if (!tinteForzado) {
    console.warn(
      `Color de playera no configurado: "${colorForzado}". Define un HEX o una entrada en "colores".`
    );

    return {
      color: 'blanco',
      archivo,
      vista: vistaNormalizada
    };
  }

  return {

    color: colorForzadoNormalizado,

    tinte: tinteForzado,

    archivo,

    vista:
      vistaNormalizada

  };

}
