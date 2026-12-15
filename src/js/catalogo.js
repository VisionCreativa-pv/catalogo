const RUTA_CATALOGO = './data/catalogo.json';
const RUTA_CONFIGURACION = './data/configuracion.json';

let catalogo = null;
let configuracion = null;

function normalizarTexto(valor) {
    return String(valor || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLocaleLowerCase('es');
}

function obtenerCategoriasIgnoradas(configuracion) {
    const listas = [
        configuracion?.categoriasIgnoradas,
        configuracion?.categoriasOcultas,
        configuracion?.categorias?.ignoradas,
        configuracion?.categorias?.ocultas,
        configuracion?.home?.categorias?.ignoradas,
        configuracion?.home?.categorias?.ocultas,
        configuracion?.ignorarCategorias
    ];

    const nombres = listas
        .filter(Array.isArray)
        .flat()
        .map(normalizarTexto)
        .filter(Boolean);

    return new Set(nombres);
}

export function filtrarCategoriasIgnoradas(datos, configuracion) {
    if (!datos || !Array.isArray(datos.categorias)) {
        return datos;
    }

    const ignoradas = obtenerCategoriasIgnoradas(configuracion);

    if (!ignoradas.size) {
        return datos;
    }

    datos.categorias = datos.categorias.filter(categoria =>
        ![categoria?.carpeta, categoria?.nombre, categoria?.prefijo]
            .map(normalizarTexto)
            .some(valor => valor && ignoradas.has(valor))
    );

    return datos;
}

function normalizarVistaPorNombre(imagen = {}) {
    const coincidencia = String(imagen.archivo || '').match(/-([CT])-([FB])(?:\.[^.]+)$/i);
    if (!coincidencia) return imagen;
    const posicionCodigo = coincidencia[1].toUpperCase();
    const vistaCodigo = coincidencia[2].toUpperCase();
    return {
        ...imagen,
        vistaCodigo,
        posicionCodigo: imagen.posicionCodigo || posicionCodigo,
        vista: vistaCodigo === 'B' ? 'back' : 'front',
        posicion: imagen.posicion || (posicionCodigo === 'T' ? 'top' : 'center')
    };
}


export async function cargarCatalogo() {

    if (catalogo) {
        return catalogo;
    }

    const respuesta =
        await fetch(RUTA_CATALOGO, { cache: 'no-store' });

    if (!respuesta.ok) {

        throw new Error(
            `No se pudo cargar el catálogo: ${respuesta.status}`
        );

    }

    catalogo = await respuesta.json();
    configuracion = configuracion || await cargarConfiguracion();
    filtrarCategoriasIgnoradas(catalogo, configuracion);
    catalogo.categorias?.forEach(categoria => {
        categoria.productos?.forEach(producto => {
            if (Array.isArray(producto.imagenes)) {
                producto.imagenes = producto.imagenes.map(normalizarVistaPorNombre);
            }
        });
    });

    return catalogo;
}


export async function cargarConfiguracion() {

    if (configuracion) {
        return configuracion;
    }

    const respuesta =
        await fetch(RUTA_CONFIGURACION);

    if (!respuesta.ok) {

        throw new Error(
            `No se pudo cargar la configuración: ${respuesta.status}`
        );

    }

    configuracion =
        await respuesta.json();

    return configuracion;
}


export async function obtenerCategorias() {

    const datos =
        await cargarCatalogo();

    return datos.categorias;
}


export async function obtenerCategoria(
    carpeta
) {

    const datos =
        await cargarCatalogo();

    return datos.categorias.find(
        categoria =>
            categoria.carpeta === carpeta
    ) || null;
}


export async function obtenerCategoriaPorNombre(
    nombre
) {

    const datos =
        await cargarCatalogo();

    if (!nombre) {
        return null;
    }

    const nombreBuscado =
        nombre
            .trim()
            .toLowerCase();

    return datos.categorias.find(
        categoria =>
            categoria.nombre
                .trim()
                .toLowerCase() ===
            nombreBuscado
    ) || null;
}


export async function obtenerProducto(
    carpeta,
    sku
) {

    const categoria =
        await obtenerCategoria(
            carpeta
        );

    if (!categoria) {
        return null;
    }

    return categoria.productos.find(
        producto =>
            producto.sku === sku
    ) || null;
}


export function seleccionarProductosAleatorios(
    productos,
    cantidad = 8
) {

    if (!Array.isArray(productos)) {
        return [];
    }

    const copia =
        [...productos];

    for (
        let indice = copia.length - 1;
        indice > 0;
        indice--
    ) {

        const aleatorio =
            Math.floor(
                Math.random() *
                (indice + 1)
            );

        [
            copia[indice],
            copia[aleatorio]
        ] = [
            copia[aleatorio],
            copia[indice]
        ];
    }

    return copia.slice(
        0,
        Math.min(
            cantidad,
            copia.length
        )
    );
}


function normalizarIdentificador(valor) {
    return normalizarTexto(
        String(valor || '')
            .trim()
            .replace(/\.(png|webp)$/i, '')
    );
}

function obtenerIdentificadoresProducto(producto) {
    const valores = [
        producto?.sku,
        producto?.numero,
        producto?.codigo,
        producto?.id,
        producto?.nombre,
        producto?.name,
        producto?.titulo,
        ...(Array.isArray(producto?.imagenes)
            ? producto.imagenes.map(imagen => imagen?.archivo)
            : [])
    ];

    return new Set(
        valores
            .map(normalizarIdentificador)
            .filter(Boolean)
    );
}

function obtenerIdentificadoresConfigurados(item) {
    if (typeof item === 'string' || typeof item === 'number') {
        return [normalizarIdentificador(item)].filter(Boolean);
    }

    if (!item || typeof item !== 'object') {
        return [];
    }

    const identificadores = [
        item.sku,
        item.skus,
        item.identificador,
        item.identificadores,
        item.nombre,
        item.archivo
    ].flat();

    return identificadores
        .map(normalizarIdentificador)
        .filter(Boolean);
}

function productoCoincideConContraste(item, identificadoresProducto) {
    return obtenerIdentificadoresConfigurados(item)
        .some(identificador => identificadoresProducto.has(identificador));
}

function obtenerConfiguracionContrasteBlanco(configuracion) {
    const temaActivo =
        configuracion?.home?.tema || 'default';
    const playeras =
        configuracion?.temas?.[temaActivo]?.playeras;
    const lista =
        Array.isArray(playeras?.contrasteBlanco)
            ? playeras.contrasteBlanco
            : [];

    return {
        temaActivo,
        playeras,
        lista
    };
}

function normalizarColorTema(color, configuracion) {
    const valor = String(color || '').trim();
    const clave = normalizarTexto(valor);

    return normalizarTexto(
        configuracion?.colores?.[clave] || valor
    );
}

export function obtenerColorPlayeraContrasteBlanco(
    producto,
    configuracion
) {
    const {
        temaActivo,
        playeras,
        lista
    } = obtenerConfiguracionContrasteBlanco(configuracion);

    if (!Array.isArray(lista) || !lista.length) {
        return null;
    }

    const identificadoresProducto =
        obtenerIdentificadoresProducto(producto);

    const grupo = lista.reduce((grupoActual, item) =>
        typeof item?.colorPlayera === 'string' &&
        item.colorPlayera.trim() &&
        productoCoincideConContraste(
            item,
            identificadoresProducto
        )
            ? item
            : grupoActual,
    null);

    const color = grupo?.colorPlayera;
    if (typeof color !== 'string' || !color.trim()) {
        return null;
    }

    const coloresPermitidos =
        Array.isArray(playeras?.contraste) && playeras.contraste.length
            ? playeras.contraste
            : playeras?.estampadoClaro;
    const colorPermitido =
        Array.isArray(coloresPermitidos) &&
        coloresPermitidos.some(
            colorTema =>
                normalizarColorTema(colorTema, configuracion) ===
                normalizarColorTema(color, configuracion)
        );

    if (!colorPermitido) {
        console.warn(
            `El color "${color}" de contrasteBlanco no está habilitado para el tema "${temaActivo}".`
        );
        return null;
    }

    return color.trim();
}

export function productoNecesitaContrasteBlanco(
    producto,
    configuracion
) {
    if (
        producto?.necesitaContraste === true ||
        producto?.imagenes?.some(
            imagen =>
                imagen?.estampadoClaro === true ||
                imagen?.necesitaContraste === true
        )
    ) {
        return true;
    }

    const { lista } =
        obtenerConfiguracionContrasteBlanco(configuracion);

    if (!Array.isArray(lista) || !lista.length) {
        return false;
    }

    const identificadoresProducto =
        obtenerIdentificadoresProducto(producto);

    return lista.some(item =>
        productoCoincideConContraste(
            item,
            identificadoresProducto
        )
    );
}


export function obtenerRutaImagen(
    categoria,
    imagen
) {
    const archivoOptimizado = String(imagen.archivo || '')
        .replace(/\.webp$/i, '.webp');

    return (
        `./diseños/` +
        `${encodeURIComponent(categoria.carpeta)}/` +
        `${encodeURIComponent(archivoOptimizado)}`
    );
}


export function obtenerImagenesProducto(
    categoria,
    producto
) {

    return producto.imagenes.map(
        imagen => ({

            ...imagen,

            url:
                obtenerRutaImagen(
                    categoria,
                    imagen
                )

        })
    );
}
