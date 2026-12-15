export function normalizarCategoria(valor) {
    return String(valor || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLocaleLowerCase('es');
}

export function obtenerPrefijoCategoria(nombreCategoria) {
    return String(nombreCategoria || '')
        .replace(/[^a-zA-ZÁÉÍÓÚÜÑáéíóúüñ]/g, '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .slice(0, 3);
}

export function obtenerCategoriasIgnoradas(configuracion) {
    const listas = [
        configuracion?.categoriasIgnoradas,
        configuracion?.categoriasOcultas,
        configuracion?.categorias?.ignoradas,
        configuracion?.categorias?.ocultas,
        configuracion?.home?.categorias?.ignoradas,
        configuracion?.home?.categorias?.ocultas,
        configuracion?.ignorarCategorias
    ];

    return new Set(
        listas
            .filter(Array.isArray)
            .flat()
            .map(normalizarCategoria)
            .filter(Boolean)
    );
}

export function categoriaEstaIgnorada(categoria, ignoradas) {
    return [categoria?.carpeta, categoria?.nombre, categoria?.prefijo]
        .map(normalizarCategoria)
        .some(valor => valor && ignoradas.has(valor));
}

export function filtrarCategoriasVisibles(catalogo, ignoradas) {
    return {
        ...catalogo,
        categorias: (catalogo?.categorias || []).filter(
            categoria => !categoriaEstaIgnorada(categoria, ignoradas)
        )
    };
}
