# Gallery Art

Gallery Art is an Angular and Firebase project with a public artwork gallery and a private admin dashboard. Visitors can browse available and sold pieces, while authorized admins manage artwork listings. The dashboard uses two-factor authentication, and artwork images are served based on visibility.

El portafolio público y el panel de administración son dos aplicaciones Angular independientes que usan el mismo backend de Firebase.

## Galería pública

La galería se publica en https://gallery-art-86aa2.web.app. Firebase Hosting administra el certificado HTTPS. El sitio carga solamente las obras disponibles y vendidas. Su endpoint de imágenes comprueba si la obra sigue siendo pública antes de entregar el archivo.

```sh
npm ci
npm ci --prefix functions
npm run build
firebase deploy --project gallery-art-86aa2 --only firestore:rules,storage,functions,hosting
```

Hosting toma los archivos únicamente de `dist/gallery-art/browser`. La compilación administrativa tiene su propio directorio, `dist/gallery-admin/browser`.

## Panel privado

```sh
npm run start:admin:production
```

Abre `http://127.0.0.1:4300` en este equipo. El servidor escucha en la interfaz local y usa Firebase de producción. Para entrar, la cuenta de Google debe tener el correo autorizado y verificado, el rol `admin` y un segundo factor TOTP. Si es el primer acceso, el panel guía el registro del autenticador y pide volver a iniciar sesión con un código nuevo.

Las reglas de Firestore y Storage verifican esos requisitos en cada operación administrativa. El archivo `cors.json` configura los orígenes locales usados por el panel al leer imágenes de Storage. No se debe publicar el directorio administrativo.

## Desarrollo y pruebas

En una terminal, inicia los emuladores. En otra, usa `npm start` para la galería en desarrollo. La configuración de desarrollo usa el proyecto de demostración.

```sh
firebase emulators:start --project demo-gallery-art --only auth,firestore,storage,functions
npm test -- --watch=false
npm run build:admin
```

La prueba de reglas inicia sus propios emuladores. Detén la instancia de desarrollo antes de ejecutarla. Comprueba el acceso público y prueba la denegación administrativa sin el correo autorizado o sin TOTP mediante identidades de prueba.

```sh
npm run test:rules
```
