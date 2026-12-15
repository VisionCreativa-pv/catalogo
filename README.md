# Visión Creativa

## Color y contraste de playeras por SKU

Configura esta opción en `src/data/configuracion.json`, dentro de
`home.recomendaciones.contrasteBlanco`. Cada grupo activa el contraste y la
sombra para los SKU indicados, y permite asignar un color de playera común:

```json
"contrasteBlanco": [
  {
    "skus": ["SKU-A", "SKU-B"],
    "colorPlayera": "azul"
  },
  {
    "sku": "SKU-C",
    "colorPlayera": "rojo"
  }
]
```

Usa `skus` para agrupar varios productos o `sku` para uno solo. Los SKU deben
coincidir con los del catálogo en `src/data/catalogo.json`. Para asignar un
color individual dentro de un grupo, agrega otra entrada después de la general:

```json
"contrasteBlanco": [
  {
    "skus": ["SKU-A", "SKU-B", "SKU-C"],
    "colorPlayera": "azul"
  },
  {
    "sku": "SKU-C",
    "colorPlayera": "rojo"
  }
]
```

La última entrada coincidente con `colorPlayera` tiene prioridad. Puedes usar
un nombre definido en el objeto `colores` de la misma configuración, como
`"azul"` o `"rojo"`, o escribir un color hexadecimal como `"#1976d2"`.

Las entradas antiguas que solo contienen una cadena, por ejemplo `"SKU-A"`,
siguen activando la sombra de contraste, pero no fuerzan un color de playera.
