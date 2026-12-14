# Árbitro Virtual · Baloncesto 5×5

La aplicación de esta carpeta se abre directamente en el índice. No solicita cuentas ni credenciales y no necesita Firebase. El acceso a las guías de estudio es público. El proveedor de alojamiento puede proteger las vistas previas por separado.

## Consulta en español

- Reglamento con 51 artículos y 6 apéndices. El filtro de público solo organiza el índice.
- Interpretaciones con búsqueda por tema y referencia, incluidos los grupos combinados como 29/51.
- Ocho guías de arbitraje con enlaces a páginas específicas.
- Señales con descripción propia y recorte de la ilustración correspondiente del apéndice A.

Los textos de estudio son orientativos. El lector muestra directamente el PDF de cambios en español y el manual de dos árbitros de la FEB. Cuando el original está en inglés, PDF.js extrae el texto de la página y Bergamot lo traduce en el dispositivo. La traducción es auxiliar, puede contener errores, perder tablas o no recuperar gráficos. No constituye una versión oficial del reglamento. La primera lectura traducida descarga aproximadamente 26 MB adicionales entre el motor y los datos de idioma. Las consultas y los textos no se envían a un servicio de traducción.

El lector permite guardar cada PDF en el navegador. La aplicación instalada guarda por separado los archivos del traductor tras el primer uso. El navegador puede eliminar datos locales si falta espacio.

## Desarrollo

Usa Node 22 o 24 y ejecuta estos comandos desde esta carpeta.

```sh
npm ci
npm run build
npm run preview
```

Durante el desarrollo usa `npm run dev`. Los pasos previos a desarrollo y compilación preparan el motor de traducción desde el paquete instalado. El archivo public/idioma.json identifica los modelos de Mozilla y sus sumas de comprobación. Para cambiar la versión del motor revisa también la ruta en src/lectura.js y la caché en vite.config.js.

Comprueba las cuatro pestañas, las referencias 37-2 y 29/51-57, la señal 54, las dos clases de lectura y el acceso a un documento guardado. Las rutas anteriores deben volver al índice.

## Actualizar el contenido

Contrasta las versiones en [FIBA](https://about.fiba.basketball/en/services/resource-hub/downloads). La edición usada corresponde al 1 de octubre de 2026. Revisa los datos de src/data, incluidas las páginas del índice, los casos y las coordenadas de las ilustraciones. Si cambia la ubicación de los manuales, actualiza documentos.json y vercel.json. El lector identifica cada copia guardada por la dirección original del PDF.
