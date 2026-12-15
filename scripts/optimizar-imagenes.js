import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const directorios = [
    path.join(ROOT, 'diseños'),
    path.join(ROOT, 'hero'),
    ROOT
];

let originales = 0;
let optimizados = 0;
let convertidos = 0;

async function procesarDirectorio(directorio) {
    if (!fs.existsSync(directorio)) return;

    for (const entrada of fs.readdirSync(directorio, { withFileTypes: true })) {
        if (entrada.name === 'node_modules' || entrada.name === 'dist' || entrada.name === '.git') {
            continue;
        }

        const ruta = path.join(directorio, entrada.name);

        if (entrada.isDirectory()) {
            await procesarDirectorio(ruta);
            continue;
        }

        if (!entrada.isFile() || !/\.png$/i.test(entrada.name)) continue;

        const rutaWebp = ruta.replace(/\.png$/i, '.webp');
        const pesoOriginal = fs.statSync(ruta).size;

        await sharp(ruta)
            .resize({
                width: 1200,
                height: 1200,
                fit: 'inside',
                withoutEnlargement: true
            })
            .webp({
                quality: 84,
                alphaQuality: 90,
                effort: 6
            })
            .toFile(rutaWebp);

        const pesoOptimizado = fs.statSync(rutaWebp).size;
        fs.unlinkSync(ruta);

        originales += pesoOriginal;
        optimizados += pesoOptimizado;
        convertidos++;
    }
}

for (const directorio of directorios) {
    await procesarDirectorio(directorio);
}

const reduccion = originales
    ? (1 - optimizados / originales) * 100
    : 0;

console.log(
    `✓ ${convertidos} PNG convertidos a WebP y eliminados`
);
console.log(
    `✓ ${(originales / 1048576).toFixed(1)} MiB → ` +
    `${(optimizados / 1048576).toFixed(1)} MiB ` +
    `(${reduccion.toFixed(1)}% menos)`
);
