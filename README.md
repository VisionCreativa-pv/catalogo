# Visión Creativa

## Color y contraste de playeras por SKU

Configura esta opción dentro del tema correspondiente, en
`temas.<tema>.playeras.contrasteBlanco`. Así solo se aplica cuando ese tema es
el seleccionado en `home.tema`. Cada grupo activa el contraste y la sombra
para los SKU indicados. En las vistas del catálogo las playeras son blancas
por defecto; solo se tiñen cuando el SKU tiene un `colorPlayera` explícito en
la configuración del tema activo. Las paletas `normal`, `contraste` y
`estampadoClaro`, así como `colorEnPortada`, no cambian por sí solas el color
de la playera.

```json
"colores": {
  "negro": "#211e25",
  "azul": "#1976d2",
  "rojo": "#D81A21",
  "naranja": "#f97316"
},
"temas": {
  "default": {
    "playeras": {
      "contraste": ["negro", "azul"],
      "contrasteBlanco": [
        {
          "skus": ["SKU-A", "SKU-B"],
          "colorPlayera": "azul"
        },
        {
          "sku": "SKU-C",
          "colorPlayera": "negro"
        }
      ]
    }
  },
  "halloween": {
    "playeras": {
      "estampadoClaro": ["blanco", "naranja", "negro"],
      "contrasteBlanco": [
        {
          "sku": "SKU-HW",
          "colorPlayera": "naranja"
        }
      ]
    }
  }
}
```

Usa `skus` para agrupar varios productos o `sku` para uno solo. Los SKU deben
coincidir con los del catálogo en `src/data/catalogo.json`. El color debe estar
en la lista `contraste` del tema; si no existe, se utiliza `estampadoClaro`.
Para asignar otro color a un SKU individual, agrega una entrada después de la
general:

```json
"contrasteBlanco": [
  {
    "skus": ["SKU-A", "SKU-B", "SKU-C"],
    "colorPlayera": "azul"
  },
  {
    "sku": "SKU-C",
    "colorPlayera": "negro"
  }
]
```

La última entrada coincidente con `colorPlayera` tiene prioridad, pero solo
dentro del tema activo. Para usar un color nuevo en un tema, agrégalo primero a
la lista `contraste` (o `estampadoClaro` si el tema no define `contraste`) de
ese tema. Los nombres se resuelven desde `colores` en
`src/data/configuracion.json`; también puedes escribir el hexadecimal si
corresponde a uno de los colores permitidos para el tema. Por ejemplo, para
usar `"rojo"` en `default`, agrega `"rojo"` a su lista `contraste`.

Las entradas antiguas que solo contienen una cadena, por ejemplo `"SKU-A"`,
siguen activando la sombra de contraste en la lista del tema, pero la playera
permanece blanca porque no especifican `colorPlayera`.
