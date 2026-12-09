# Espacio Kihnally — carta digital

Sitio en React + Vite publicado en GitHub Pages:
https://vibarachokit-design.github.io/cafeteria_mejillones/

No usa bases de datos externas (se eliminó Supabase). Todo el contenido vive en el propio repositorio.

## Cómo se administra

Panel: **https://vibarachokit-design.github.io/cafeteria_mejillones/#admin**
(también hay un candado pequeño en el pie de página).

Desde el panel se editan:

- **Productos**: nombre, descripción, precio, categoría, foto, destacado, visible/oculto, orden.
- **Categorías**: nombre, ícono y orden.
- **Textos**: marca y logo, sección menú, “Nosotros”, contacto/horarios/redes y pie de página.
- **Galería**: fotos, descripciones y categorías.
- **Cuenta**: cambiar usuario/contraseña, descargar o importar respaldos.

Los cambios quedan como **borrador** (guardado en el navegador) hasta presionar **Publicar**.
“Vista previa” abre el sitio mostrando el borrador. Al publicar se crea un commit con
`public/content.json` y las fotos nuevas en `public/uploads/`; GitHub Actions redespliega el
sitio y los cambios se ven en 1–2 minutos.

### Primera configuración (una sola vez)

1. Crea un token en GitHub → Settings → Developer settings → **Fine-grained tokens**:
   - Repository access: *Only select repositories* → `cafeteria_mejillones`
   - Permissions → **Contents: Read and write** (opcional: Actions: Read-only)
2. Abre `#admin`, pega el token y define el usuario y contraseña del administrador.

El token queda cifrado (AES-256 con una clave derivada de la contraseña, PBKDF2) en
`public/admin-config.json`. Sin la contraseña no se puede publicar nada.
Si se olvida la contraseña: “¿Olvidaste la contraseña?” en el login y configurar con un token nuevo.

> Usa una contraseña larga: el archivo cifrado es público, así que una contraseña débil podría
> adivinarse por fuerza bruta. Si el token vence, repite la configuración con uno nuevo.

## Archivos clave

| Archivo | Para qué |
| --- | --- |
| `public/content.json` | Contenido publicado (lo escribe el panel). Si no existe se usa `src/content/defaultContent.ts`. |
| `public/uploads/` | Fotos subidas desde el panel. |
| `public/admin-config.json` | Usuario + token cifrado. |
| `src/admin/` | Panel de administración. |
| `src/content/` | Tipos y contenido por defecto. |

## Desarrollo local

```bash
npm install
npm run dev      # http://localhost:5173/cafeteria_mejillones/
npm run build
```

Cada push a `main` despliega automáticamente (`.github/workflows/deploy.yml`).
Si editas código a mano, haz `git pull` antes: el panel también hace commits en `main`.
