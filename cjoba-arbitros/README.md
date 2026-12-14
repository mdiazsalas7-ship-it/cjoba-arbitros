# Árbitro Virtual · Baloncesto 5×5

Esta carpeta es la aplicación de Vercel. Usa Node 22 o 24 y ejecuta aquí los comandos de npm.

- Biblioteca con guías propias en español, índice de los 51 artículos y 6 apéndices y acceso por referencia OBRI.
- Lector de los PDF originales de FIBA con zoom, selección de página y guardado local opcional.
- Señales ilustradas del apéndice A, videos y comunidad.

El reglamento v1.1 y las interpretaciones v1.0 corresponden al 1 de octubre de 2026. Los originales están en inglés, salvo el documento de cambios en español. Las versiones de los manuales se indican por separado. Verifica las ediciones en [FIBA](https://about.fiba.basketball/en/services/resource-hub/downloads).

Al cambiar de edición, revisa los números y las páginas en reglas.json y obri.json. Actualiza las URL, versiones, tamaño y número de páginas en documentos.json y las rutas de los manuales en vercel.json. El lector usa la URL original como clave para la copia local. Cada usuario guarda los PDF de su elección desde el lector. El dispositivo puede borrar los datos si falta espacio.

Para probar el cambio usa npm ci, npm run build y npm run preview. Verifica las pestañas, las referencias 37-2 y 29/51-57, una señal, el acceso a los manuales y la recarga sin conexión tras guardar un PDF.

## 1. Probar en tu computadora (opcional)

Necesitas tener instalado [Node.js](https://nodejs.org) (versión 22 o 24).

```bash
npm install
npm run dev
```

Abre la dirección que aparece (normalmente http://localhost:5173).

## 2. Subir a GitHub

```bash
git init
git add .
git commit -m "Primera versión de la app de árbitros"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/cjoba-arbitros.git
git push -u origin main
```

(Crea antes el repositorio vacío `cjoba-arbitros` en github.com.)

## 3. Desplegar en Vercel

1. Entra en [vercel.com](https://vercel.com) e inicia sesión con tu cuenta de GitHub.
2. **Add New → Project** y elige el repositorio `cjoba-arbitros`.
3. Vercel detecta Vite automáticamente. No cambies nada:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. **Deploy**. En un par de minutos tendrás una URL pública.

Cada vez que hagas `git push`, Vercel vuelve a desplegar solo.

## 4. Activar la comunidad (Firestore)

La biblioteca funciona sin iniciar sesión. Para abrir un documento por primera vez se necesita conexión.
El área Interactiva intenta usar **Firestore**; si no está activo, las jugadas se muestran solo
en la sesión actual. Para guardarlas de verdad:

1. En [console.firebase.google.com](https://console.firebase.google.com) abre el proyecto **cjoba-app**.
2. **Build → Firestore Database → Create database** (empieza en modo de prueba).
3. Cuando vayas a lanzar en serio, cambia las Reglas de Seguridad. Un punto de partida razonable:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /casos/{doc} {
         allow read: if true;
         allow create: if request.resource.data.titulo is string
                       && request.resource.data.titulo.size() > 0;
         allow update, delete: if false;
       }
       match /opiniones/{doc} {
         allow read: if true;
         allow create: if request.resource.data.texto is string
                       && request.resource.data.texto.size() > 0;
         allow update, delete: if false;
       }
     }
   }
   ```

4. Para las fotos de las jugadas, activa **Storage** (ya lo tienes) y pon estas reglas en
   Storage → Rules para permitir subir imágenes a la carpeta `casos/`:

   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /casos/{img} {
         allow read: if true;
         allow write: if request.resource.size < 8 * 1024 * 1024
                      && request.resource.contentType.matches('image/.*');
       }
     }
   }
   ```

   Esto deja leer las jugadas a cualquiera y crear nuevas con título, pero impide borrarlas o
   modificarlas sin un sistema de cuentas. Cuando añadas autenticación, endurece estas reglas.

> La `apiKey` que aparece en `src/firebase.js` **no es un secreto**: en apps web de Firebase va
> en el cliente a propósito y solo identifica el proyecto. Quien protege tus datos son las Reglas
> de Seguridad de arriba.

## Estructura

```
src/
  data/          índices, guías, documentos, casos y videos
  pages/         Estudios, Lector, Senales, Videos, Interactiva
  firebase.js    conexión con Firebase
  App.jsx        navegación entre las cuatro áreas
  index.css      diseño
```

Para actualizar el contenido del reglamento, edita los archivos de `src/data/` y vuelve a hacer push.

## 5. Activar el inicio de sesión (Google)

1. En la consola de Firebase → **Build → Authentication → Get started**.
2. En **Sign-in method**, habilita **Google** y guarda.
3. En **Authentication → Settings → Authorized domains**, añade tu dominio de Vercel
   (por ejemplo `arbitro-virtual.vercel.app`) y `localhost` para pruebas.

### Roles e instructores
Al entrar por primera vez, cada persona se crea en Firestore en la colección **`usuarios`**
con `rol: "arbitro"`. Para convertir a alguien en **instructor** (puede marcar respuestas como
verificadas): en Firestore, abre `usuarios/{su-uid}` y cambia el campo `rol` a `"instructor"`.

### Reglas de seguridad (Firestore) con sesión
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function esInstructor() {
      return request.auth != null &&
        get(/databases/$(database)/documents/usuarios/$(request.auth.uid)).data.rol == 'instructor';
    }
    match /usuarios/{uid} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == uid;
    }
    match /casos/{doc} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if esInstructor();   // solo instructores verifican
      allow delete: if false;
    }
    match /opiniones/{doc} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if false;
    }
    match /ranking/{uid} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

## 6. Videoteca (colección `videos`)
La pestaña Videos incrusta clips de YouTube. Trae unos de muestra y los **instructores** pueden
agregar más pegando el enlace. Para guardarlos, añade esta regla en Firestore:

```
    match /videos/{doc} {
      allow read: if true;
      allow create: if esInstructor();   // solo instructores agregan
      allow update, delete: if false;
    }
```
La videoteca completa de FIBA está en su app **iRef Academy** (no se puede incrustar);
por eso la pestaña incluye un acceso directo a la biblioteca oficial de FIBA.
