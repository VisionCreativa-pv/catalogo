/* =========================================================
   VISIÓN CREATIVA — COLECCIONES
========================================================= */

import {
    obtenerConfiguracionPlayera,
    obtenerMascaraPlayera
} from '../motor/playeras.js';
import {
    obtenerRutaImagen,
    obtenerColorPlayeraContrasteBlanco,
    productoNecesitaContrasteBlanco
} from '../catalogo.js';

const PLAYERA_FRENTE = './hero/playeras/playera-frente.webp';
const PLAYERA_ESPALDA = './hero/playeras/playera-espalda.webp';

let catalogoActual = null;
let configuracionActual = null;
let ultimoFondoColeccion = null;


/* =========================================================
   CONTENEDOR
========================================================= */

function obtenerContenedor(){

    return document.querySelector(
        '#homeDesignGrid'
    );

}


/* =========================================================
   CATEGORÍAS
========================================================= */

function obtenerCategorias(){

    if(
        !catalogoActual ||
        !Array.isArray(
            catalogoActual.categorias
        )
    ){

        return [];

    }

    return catalogoActual.categorias;

}


/* =========================================================
   FONDOS DE LAS CARDS DE COLECCIONES
========================================================= */

function obtenerFondosColeccion(){

    const tema =
        configuracionActual?.home?.tema;

    const fondos =
        configuracionActual
            ?.temas
            ?. [tema]
            ?.colecciones
            ?.fondos;

    if(
        !Array.isArray(fondos) ||
        !fondos.length
    ){

        console.warn(
            'No hay fondos configurados para el tema:',
            tema
        );

        return [];

    }

    return fondos.filter(
        fondo =>
            typeof fondo === 'string' &&
            fondo.trim() !== ''
    );

}


function obtenerFondoAleatorio(){

    const fondos =
        obtenerFondosColeccion();

    if(!fondos.length){

        return '';

    }

    if(fondos.length === 1){

        ultimoFondoColeccion =
            fondos[0];

        return fondos[0];

    }

    const opciones =
        fondos.filter(
            fondo =>
                fondo !==
                ultimoFondoColeccion
        );

    const fondo =
        opciones[
            Math.floor(
                Math.random() *
                opciones.length
            )
        ];

    ultimoFondoColeccion =
        fondo;

    return fondo;

}


function obtenerPlayeraPortada(imagen, fondoTarjeta, indice, producto) {
    const tema = configuracionActual?.temas?.[configuracionActual?.home?.tema || 'default'];
    return obtenerConfiguracionPlayera({
        configuracion: configuracionActual,
        estampadoClaro:
            imagen?.estampadoClaro === true ||
            imagen?.necesitaContraste === true ||
            producto?.necesitaContraste === true ||
            productoNecesitaContrasteBlanco(
                producto,
                configuracionActual
            ),
        fondoTarjeta,
        indice,
        vista: imagen?.vista === 'back' ? 'back' : 'front',
        colorForzado: obtenerColorPlayeraContrasteBlanco(
            producto,
            configuracionActual
        ),
        presentacion: {
            playeraColor: tema?.playeras?.colorEnPortada === true
        }
    });
}


/* =========================================================
   IMAGEN PRINCIPAL
========================================================= */

function obtenerImagenPrincipal(
    producto
){

    if(
        !producto ||
        !Array.isArray(
            producto.imagenes
        ) ||
        !producto.imagenes.length
    ){

        return null;

    }

    const frenteCentro =
        producto.imagenes.find(
            imagen =>
                imagen?.vista === 'front' &&
                imagen?.posicion === 'center'
        );

    if(frenteCentro){

        return frenteCentro;

    }

    const frente =
        producto.imagenes.find(
            imagen =>
                imagen?.vista === 'front'
        );

    if(frente){

        return frente;

    }

    return producto.imagenes[0];

}


/* =========================================================
   RUTA DEL DISEÑO
========================================================= */

function obtenerRutaDiseño(
    categoria,
    imagen
){

    if(
        !categoria?.carpeta ||
        !imagen?.archivo
    ){

        return '';

    }

    return obtenerRutaImagen(categoria, imagen);
}


/* =========================================================
   POSICIÓN DEL ESTAMPADO
========================================================= */

function aplicarPosicionEstampado(
    print,
    imagen
){

    if(
        imagen?.posicion === 'top'
    ){

        print.classList.add(
            'print-top'
        );

    }else{

        print.classList.add(
            'print-center'
        );

    }

    if(
        imagen?.vista === 'back'
    ){

        print.classList.add(
            'print-back'
        );

    }else{

        print.classList.add(
            'print-front'
        );

    }

}


/* =========================================================
   CREAR TARJETA
========================================================= */

function crearTarjeta(
    categoria,
    producto,
    indice
){

    const imagen =
        obtenerImagenPrincipal(
            producto
        );

    if(!imagen){

        return null;

    }


    /* -----------------------------------------------------
       CARD
    ----------------------------------------------------- */

    const card = document.createElement('article');

card.className =
    'home-card home-collection-card';

card.dataset.producto =
    producto.sku ||
    producto.numero ||
    producto.id ||
    '';
card.dataset.search = [
    categoria.nombre, categoria.carpeta, producto.sku, producto.codigo, producto.numero,
    producto.nombre, producto.name, producto.titulo, producto.descripcion,
    Array.isArray(producto.tags) ? producto.tags.join(' ') : producto.tags,
    Array.isArray(producto.etiquetas) ? producto.etiquetas.join(' ') : producto.etiquetas
].filter(Boolean).join(' ');

    /* -----------------------------------------------------
       FOTO
    ----------------------------------------------------- */

    const photo =
        document.createElement(
            'div'
        );

    photo.className =
        'home-photo';

    const fondoTarjeta = obtenerFondoAleatorio();
    photo.style.backgroundColor = fondoTarjeta;


    /* -----------------------------------------------------
       PLAYERA
    ----------------------------------------------------- */

    const miniShirt =
        document.createElement(
            'div'
        );

    const playeraPortada = obtenerPlayeraPortada(imagen, fondoTarjeta, indice, producto);
    const rutaPlayera = imagen.vista === 'back'
        ? PLAYERA_ESPALDA
        : PLAYERA_FRENTE;

    miniShirt.className =
        `home-mini-shirt shirt-${playeraPortada.color}`;

    if (playeraPortada.tinte) {
        miniShirt.style.setProperty(
            '--shirt-tint',
            playeraPortada.tinte
        );
    }

    miniShirt.style.setProperty(
        '--shirt-mask',
        obtenerMascaraPlayera(rutaPlayera)
    );


    const shirt =
        document.createElement(
            'img'
        );

    shirt.className =
        'home-mini-shirt-base';

    shirt.src = rutaPlayera;

    shirt.alt =
        'Playera';

    shirt.loading =
        'lazy';

    shirt.decoding =
        'async';


    /* -----------------------------------------------------
       ESTAMPADO
    ----------------------------------------------------- */

    const print =
        document.createElement(
            'img'
        );

    print.className =
        'home-mini-print';


    aplicarPosicionEstampado(
        print,
        imagen
    );


    print.src =
        obtenerRutaDiseño(
            categoria,
            imagen
        );

    print.alt =
        producto.sku || producto.numero || '';

    print.loading =
        'lazy';

    print.decoding =
        'async';


    /*
     * CONTRASTE
     *
     * Conserva el resultado del scanner:
     *
     * producto.necesitaContraste === true
     *
     * y además utiliza la misma configuración
     * de contraste de Recomendaciones.
     */

    const contrasteSobreBlanco =
        imagen?.estampadoClaro === true ||
        imagen?.necesitaContraste === true ||
        producto.necesitaContraste === true ||
        productoNecesitaContrasteBlanco(
            producto,
            configuracionActual
        );

    if(contrasteSobreBlanco){

        print.classList.add(
            'contraste-blanco'
        );

    }


    miniShirt.append(
        shirt,
        print
    );


    
photo.append(
        miniShirt
    );


    /* -----------------------------------------------------
       NOMBRE
    ----------------------------------------------------- */

    const name =
        document.createElement(
            'span'
        );

    name.className =
        'home-name';

    name.textContent =
        producto.sku || producto.numero || '';


    /* -----------------------------------------------------
       PRECIO
    ----------------------------------------------------- */

    const price =
        document.createElement(
            'span'
        );

    price.className =
        'home-price';

    const valorPrecio = Number(producto.precio);
    const mostrarPrecio = Number.isFinite(valorPrecio) && valorPrecio > 0;
    price.hidden = !mostrarPrecio;
    if (mostrarPrecio) {
        price.textContent = valorPrecio.toLocaleString('es-MX', {
            style: 'currency',
            currency: 'MXN'
        });
    }


    /* -----------------------------------------------------
       CARD COMPLETA
    ----------------------------------------------------- */

    card.append(photo, name);
    if (mostrarPrecio) card.append(price);


    return card;

}


/* =========================================================
   CREAR BLOQUE DE CATEGORÍA
========================================================= */

function crearBloqueCategoria(
    categoria,
    {
        productos: productosConfigurados,
        mostrarVerTodo = true
    } = {}
){

    const bloque =
        document.createElement(
            'section'
        );

    bloque.className =
        'home-category-block';

    bloque.dataset.categoria =
        categoria.carpeta ||
        categoria.nombre ||
        '';


    /* =====================================================
       CABECERA
    ===================================================== */

    const head =
        document.createElement(
            'div'
        );

    head.className =
        'home-category-block-head';


    /* -----------------------------------------------------
       TEXTOS
    ----------------------------------------------------- */

    const textos =
        document.createElement(
            'div'
        );


    const title =
        document.createElement(
            'h3'
        );

    title.className =
        'home-category-title';

    title.textContent =
        categoria.nombre ||
        categoria.carpeta ||
        'Colección';


    const sub =
        document.createElement(
            'p'
        );

    sub.className =
        'home-category-sub';


    const productosCategoria =
        Array.isArray(categoria.productos)
            ? categoria.productos
            : [];
    const productos =
        Array.isArray(productosConfigurados)
            ? productosConfigurados
            : productosCategoria;
    const productosBloque =
        mostrarVerTodo
            ? productos.slice(0, 8)
            : productos;
    const cantidad =
        productosConfigurados
            ? productos.length
            : productosCategoria.length;


    sub.textContent =
        `${cantidad} diseños`;


    textos.append(
        title,
        sub
    );


    /* -----------------------------------------------------
       VER TODO
    ----------------------------------------------------- */

    if (mostrarVerTodo) {
        const verTodo =
            document.createElement(
                'button'
            );

        verTodo.type =
            'button';

        verTodo.className =
            'home-see home-category-see';

        verTodo.textContent =
            'Ver todo';

        verTodo.addEventListener(
            'click',
            () => {
                mostrarCategoriaCompleta(
                    categoria
                );
            }
        );

        head.append(
            textos,
            verTodo
        );
    } else {
        head.append(textos);
    }


    /* =====================================================
       GRID
    ===================================================== */

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'home-category-grid';


    productosBloque
        .forEach(
        (producto, indice) => {

                const card =
                    crearTarjeta(
                        categoria,
                    producto,
                    indice
                    );


                if(card){

                    grid.appendChild(
                        card
                    );

                }

            }
        );


    bloque.append(
        head,
        grid
    );


    return bloque;

}


function normalizarTextoBusqueda(valor) {
    return String(valor || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLocaleLowerCase('es-MX');
}


function obtenerTextoBuscable(categoria, producto) {
    return [
        categoria?.nombre,
        categoria?.carpeta,
        producto?.sku,
        producto?.codigo,
        producto?.numero,
        producto?.id,
        producto?.nombre,
        producto?.name,
        producto?.titulo,
        producto?.descripcion,
        producto?.tags,
        producto?.etiquetas,
        ...(Array.isArray(producto?.imagenes)
            ? producto.imagenes.map(imagen => imagen?.archivo)
            : [])
    ]
        .flat()
        .filter(Boolean)
        .join(' ');
}


export function renderizarResultadosBusqueda(
    catalogo,
    configuracion,
    query,
    contenedor
) {
    catalogoActual = catalogo;
    configuracionActual = configuracion;

    const termino = normalizarTextoBusqueda(query);
    if (!contenedor || !termino) {
        contenedor?.replaceChildren();
        return 0;
    }

    const bloques = [];
    let total = 0;

    (Array.isArray(catalogo?.categorias) ? catalogo.categorias : [])
        .forEach(categoria => {
            const productos = (Array.isArray(categoria?.productos) ? categoria.productos : [])
                .filter(producto =>
                    normalizarTextoBusqueda(
                        obtenerTextoBuscable(categoria, producto)
                    ).includes(termino)
                );

            if (!productos.length) return;

            const bloque = crearBloqueCategoria(categoria, {
                productos,
                mostrarVerTodo: false
            });
            if (!bloques.length) {
                bloque.classList.add('search-first-result');
            }
            bloques.push(bloque);
            total += productos.length;
        });

    contenedor.replaceChildren(...bloques);
    return total;
}


/* =========================================================
   RENDERIZAR TODAS LAS CATEGORÍAS
========================================================= */

function renderizarTodasLasCategorias(){

    const contenedor =
        obtenerContenedor();


    if(!contenedor){

        console.warn(
            'No existe #homeDesignGrid'
        );

        return;

    }


    contenedor.innerHTML =
        '';


    const categorias =
        obtenerCategorias();


    categorias.forEach(
        categoria => {

            if(
                !Array.isArray(
                    categoria.productos
                ) ||
                !categoria.productos.length
            ){

                return;

            }


            const bloque =
                crearBloqueCategoria(
                    categoria
                );


            contenedor.appendChild(
                bloque
            );

        }
    );


    console.log(
        '✓ Colecciones por categoría:',
        categorias.length
    );

}


/* =========================================================
   MOSTRAR UNA CATEGORÍA
========================================================= */

function desplazarASeccion(elemento) {
    const home = document.querySelector('#catalogHome');

    if (!home || !elemento) {
        return;
    }

    const alturaHeader =
        home.querySelector('.home-topbar')?.getBoundingClientRect().height || 0;
    const top =
        elemento.getBoundingClientRect().top -
        home.getBoundingClientRect().top +
        home.scrollTop -
        alturaHeader -
        12;

    home.scrollTo({
        top: Math.max(0, top),
        behavior: 'smooth'
    });
}

function mostrarCategoria(
    nombre,
    { desplazar = false } = {}
){

    const contenedor =
        obtenerContenedor();


    if(!contenedor){

        return;

    }


    const buscado =
        String(
            nombre || ''
        )
        .trim()
        .toLowerCase();


    const categoria =
        obtenerCategorias().find(
            item => {

                const nombreCategoria =
                    String(
                        item?.nombre || ''
                    )
                    .trim()
                    .toLowerCase();


                const carpeta =
                    String(
                        item?.carpeta || ''
                    )
                    .trim()
                    .toLowerCase();


                return (
                    nombreCategoria === buscado ||
                    carpeta === buscado
                );

            }
        );


    if(!categoria){

        console.warn(
            'No se encontró categoría:',
            nombre
        );

        return;

    }


    contenedor.innerHTML =
        '';


    const bloque =
        crearBloqueCategoria(
            categoria
        );


    contenedor.appendChild(
        bloque
    );

    if (desplazar) {
        window.requestAnimationFrame(() => desplazarASeccion(bloque));
    }

}


/* =========================================================
   MOSTRAR CATEGORÍA COMPLETA
========================================================= */

function mostrarCategoriaCompleta(
    categoria,
    { soloCategoria = false } = {}
){

    const contenedor =
        obtenerContenedor();


    if(!contenedor){

        return;

    }


    contenedor.innerHTML =
        '';


    const bloque =
        document.createElement(
            'section'
        );

    bloque.className =
        'home-category-block home-category-full';


    /* -----------------------------------------------------
       CABECERA
    ----------------------------------------------------- */

    const head =
        document.createElement(
            'div'
        );

    head.className =
        'home-category-block-head';


    const textos =
        document.createElement(
            'div'
        );


    const title =
        document.createElement(
            'h3'
        );

    title.className =
        'home-category-title';

    title.textContent =
        categoria.nombre ||
        categoria.carpeta;


    const sub =
        document.createElement(
            'p'
        );

    sub.className =
        'home-category-sub';

    sub.textContent =
        'Todos nuestros diseños';


    textos.append(
        title,
        sub
    );


    const volver =
        document.createElement(
            'button'
        );

    volver.type =
        'button';

    volver.className =
        'home-see home-category-see';

    volver.textContent =
        '← Volver';


    volver.addEventListener(
        'click',
        () => {

            document.querySelector('#catalogHome')?.classList.remove('category-view-active');
            renderizarTodasLasCategorias();

            activarBotonTodos();

        }
    );


    head.append(
        textos,
        volver
    );


    /* -----------------------------------------------------
       GRID COMPLETO
    ----------------------------------------------------- */

    const grid =
        document.createElement(
            'div'
        );

    grid.className =
        'home-category-grid';


    const productos =
        Array.isArray(
            categoria.productos
        )
            ? categoria.productos
            : [];


    productos.forEach(
        (producto, indice) => {

            const card =
                crearTarjeta(
                    categoria,
                    producto,
                    indice
                );


            if(card){

                grid.appendChild(
                    card
                );

            }

        }
    );


    bloque.append(
        head,
        grid
    );


    contenedor.appendChild(
        bloque
    );


    /* -----------------------------------------------------
       REGRESAR A LA SECCIÓN
    ----------------------------------------------------- */

    const home =
        document.querySelector(
            '#catalogHome'
        );


    if(home){
        if (soloCategoria) {
            home.classList.add('category-view-active');
            home.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            const seccion = document.querySelector('#homeAllSection');
            home.scrollTo({ top: seccion?.offsetTop || 0, behavior: 'smooth' });
        }

    }

}


/* Abre todos los diseños de una categoría desde cualquier sección del home. */
export function mostrarCategoriaCompletaPorNombre(nombre) {
    const buscado = String(nombre || '').trim().toLocaleLowerCase('es');
    const categoria = obtenerCategorias().find(item => {
        const titulo = String(item?.nombre || '').trim().toLocaleLowerCase('es');
        const carpeta = String(item?.carpeta || '').trim().toLocaleLowerCase('es');
        return titulo === buscado || carpeta === buscado;
    });

    if (!categoria) {
        console.warn('No se encontró la categoría configurada para Ver todo:', nombre);
        return false;
    }

    mostrarCategoriaCompleta(categoria, { soloCategoria: true });

    const claves = [categoria.nombre, categoria.carpeta]
        .filter(Boolean)
        .map(valor => String(valor).trim().toLocaleLowerCase('es'));
    document.querySelectorAll('#homeCategoryNav .home-cat').forEach(boton => {
        const clave = String(boton.dataset.categoria || '').trim().toLocaleLowerCase('es');
        boton.classList.toggle('active', claves.includes(clave));
    });

    return true;
}


/* =========================================================
   BOTÓN TODOS
========================================================= */

function activarBotonTodos(){

    const nav =
        document.querySelector(
            '#homeCategoryNav'
        );


    if(!nav){

        return;

    }


    nav.querySelectorAll(
        '.home-cat'
    ).forEach(
        boton => {

            const texto =
                boton.textContent
                    .trim()
                    .toLowerCase();


            boton.classList.toggle(
                'active',
                texto === 'todos'
            );

        }
    );

}


/* =========================================================
   OCULTAR CABECERA GENERAL "TODOS"
========================================================= */

function ocultarCabeceraGeneral(){

    const seccion =
        document.querySelector(
            '#homeAllSection'
        );


    if(!seccion){

        return;

    }


    const cabecera =
        seccion.querySelector(
            ':scope > .home-rec-head'
        );


    if(cabecera){

        cabecera.style.display =
            'none';

    }


}


function mostrarPestanaTodos() {
    return configuracionActual?.mostrarPestanaTodos !== false
        && configuracionActual?.mostrarTodos !== false
        && configuracionActual?.home?.categorias?.mostrarTodos !== false;
}


/* =========================================================
   CONFIGURAR BOTONES DE CATEGORÍAS
========================================================= */

function configurarCategorias(catalogo){

    const nav =
        document.querySelector(
            '#homeCategoryNav'
        );


    if(!nav){

        return;

    }


    nav.replaceChildren();
    const categorias = Array.isArray(catalogo?.categorias) ? catalogo.categorias : [];
    const categoriasConProductos = categorias
        .filter(categoria => Array.isArray(categoria.productos) && categoria.productos.length);
    const opciones = [
        ...(mostrarPestanaTodos()
            ? [{ nombre: 'Todos', categoria: null }]
            : []),
        ...categoriasConProductos
            .map(categoria => ({ nombre: categoria.nombre || categoria.carpeta, categoria }))
    ];

    opciones.forEach(({ nombre, categoria }, indice) => {
        const boton = document.createElement('button');
        boton.type = 'button';
        boton.className = `home-cat${indice === 0 ? ' active' : ''}`;
        boton.dataset.categoria = categoria?.carpeta || categoria?.nombre || 'todos';

        if (categoria) {
            const producto = categoria.productos.find(item => obtenerImagenPrincipal(item));
            const imagen = producto && obtenerImagenPrincipal(producto);
            const ruta = imagen && obtenerRutaDiseño(categoria, imagen);
            if (ruta) {
                const thumb = document.createElement('img');
                thumb.className = 'home-cat-thumb';
                thumb.src = ruta;
                thumb.alt = '';
                thumb.loading = 'lazy';
                boton.append(thumb);
            }
        }

        const label = document.createElement('span');
        label.textContent = nombre;
        boton.append(label);
        boton.addEventListener('click', () => {
            nav.querySelectorAll('.home-cat').forEach(item => item.classList.toggle('active', item === boton));
            if (!categoria) {
                renderizarTodasLasCategorias();
                window.requestAnimationFrame(() => {
                    desplazarASeccion(document.querySelector('#homeAllSection'));
                });
            } else {
                mostrarCategoria(
                    categoria.nombre || categoria.carpeta,
                    { desplazar: true }
                );
            }
        });
        nav.append(boton);
    });

}


/* =========================================================
   FUNCIÓN PÚBLICA
========================================================= */

export function renderizarColecciones(
    catalogo,
    configuracion
){

    catalogoActual =
        catalogo;

    configuracionActual =
        configuracion;


    ultimoFondoColeccion =
        null;


    ocultarCabeceraGeneral();


    configurarCategorias(catalogo);


    if (mostrarPestanaTodos()) {
        activarBotonTodos();
        renderizarTodasLasCategorias();
    } else {
        const primeraCategoria = obtenerCategorias().find(categoria =>
            Array.isArray(categoria.productos) && categoria.productos.length
        );

        if (primeraCategoria) {
            mostrarCategoria(primeraCategoria.nombre || primeraCategoria.carpeta);
        } else {
            obtenerContenedor()?.replaceChildren();
        }
    }


    console.log(
        '✓ Colecciones cargadas correctamente'
    );

}
