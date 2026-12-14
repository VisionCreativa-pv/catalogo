import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import {
    categoriaEstaIgnorada,
    filtrarCategoriasVisibles,
    normalizarCategoria,
    obtenerPrefijoCategoria,
    obtenerCategoriasIgnoradas
} from './categorias.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

function limpiarDist() {
    if (fs.existsSync(DIST)) {
        fs.rmSync(DIST, {
            recursive: true,
            force: true
        });
    }

    fs.mkdirSync(DIST, {
        recursive: true
    });
}

function copiarArchivo(origen, destino) {
    fs.mkdirSync(path.dirname(destino), {
        recursive: true
    });

    fs.copyFileSync(origen, destino);
}

function copiarCarpeta(origen, destino) {
    if (!fs.existsSync(origen)) {
        console.log(`⚠ No existe: ${origen}`);
        return;
    }

    fs.cpSync(origen, destino, {
        recursive: true
    });
}

async function copiarDisenosOptimizados(
    origen,
    destino,
    catalogo,
    categoriasIgnoradas
) {
    if (!fs.existsSync(origen)) {
        console.log(`⚠ No existe: ${origen}`);
        return;
    }

    let bytesOriginales = 0;
    let bytesOptimizados = 0;

    async function procesarCarpeta(carpetaOrigen, carpetaDestino) {
        for (const entrada of fs.readdirSync(carpetaOrigen, { withFileTypes: true })) {
            const rutaOrigen = path.join(carpetaOrigen, entrada.name);
            const rutaDestino = path.join(carpetaDestino, entrada.name);

            if (entrada.isDirectory()) {
                if (carpetaOrigen === origen) {
                    const categoriaAnterior =
                        catalogo?.categorias?.find(
                            categoria =>
                                normalizarCategoria(categoria.carpeta) ===
                                normalizarCategoria(entrada.name)
                        );
                    const referenciaCategoria = {
                        carpeta: entrada.name,
                        nombre: categoriaAnterior?.nombre || entrada.name,
                        prefijo: categoriaAnterior?.prefijo || obtenerPrefijoCategoria(entrada.name)
                    };

                    if (categoriaEstaIgnorada(referenciaCategoria, categoriasIgnoradas)) {
                        console.log(
                            `⏭ Se omiten imágenes de categoría inhabilitada: ${entrada.name}`
                        );
                        continue;
                    }
                }

                await procesarCarpeta(rutaOrigen, rutaDestino);
                continue;
            }

            if (!entrada.isFile()) continue;

            if (/\.png$/i.test(entrada.name)) {
                const rutaWebp = rutaDestino.replace(/\.png$/i, '.webp');
                fs.mkdirSync(path.dirname(rutaWebp), { recursive: true });

                await sharp(rutaOrigen)
                    .resize({
                        width: 1200,
                        height: 1200,
                        fit: 'inside',
                        withoutEnlargement: true
                    })
                    .webp({
                        quality: 84,
                        alphaQuality: 90,
                        effort: 5
                    })
                    .toFile(rutaWebp);

                bytesOriginales += fs.statSync(rutaOrigen).size;
                bytesOptimizados += fs.statSync(rutaWebp).size;
                continue;
            }

            if (/\.png\.off$/i.test(entrada.name)) continue;

            copiarArchivo(rutaOrigen, rutaDestino);
        }
    }

    await procesarCarpeta(origen, destino);

    if (bytesOriginales > 0) {
        const reduccion = (1 - bytesOptimizados / bytesOriginales) * 100;
        console.log(
            `✓ Diseños optimizados: ${(bytesOriginales / 1048576).toFixed(1)} MiB → ` +
            `${(bytesOptimizados / 1048576).toFixed(1)} MiB ` +
            `(${reduccion.toFixed(1)}% menos)`
        );
    }
}

async function construir() {
    console.log('Construyendo catálogo...');

    limpiarDist();

    // HTML
    copiarArchivo(
        path.join(SRC, 'index.template.html'),
        path.join(DIST, 'index.html')
    );

    // CSS
    copiarCarpeta(
        path.join(SRC, 'css'),
        path.join(DIST, 'css')
    );

    // JavaScript
    copiarCarpeta(
        path.join(SRC, 'js'),
        path.join(DIST, 'js')
    );

    // Datos
    copiarCarpeta(
        path.join(SRC, 'data'),
        path.join(DIST, 'data')
    );

    // Hero
    copiarCarpeta(
        path.join(ROOT, 'hero'),
        path.join(DIST, 'hero')
    );

    // Diseños
    const configuracion = JSON.parse(
        fs.readFileSync(path.join(SRC, 'data', 'configuracion.json'), 'utf8')
    );
    const catalogo = JSON.parse(
        fs.readFileSync(path.join(SRC, 'data', 'catalogo.json'), 'utf8')
    );
    const categoriasIgnoradas = obtenerCategoriasIgnoradas(configuracion);
    const catalogoPublicado = filtrarCategoriasVisibles(catalogo, categoriasIgnoradas);
    fs.writeFileSync(
        path.join(DIST, 'data', 'catalogo.json'),
        JSON.stringify(catalogoPublicado, null, 2),
        'utf8'
    );
    await copiarDisenosOptimizados(
        path.join(ROOT, 'diseños'),
        path.join(DIST, 'diseños'),
        catalogo,
        categoriasIgnoradas
    );

    console.log('✓ Build completado');
    console.log(`✓ Salida: ${DIST}`);
}

construir().catch(error => {
    console.error('\n✗ Error al optimizar las imágenes y construir el catálogo:\n');
    console.error(error);
    process.exitCode = 1;
});
