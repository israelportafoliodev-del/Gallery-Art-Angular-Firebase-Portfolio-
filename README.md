# Gallery Art

Gallery Art is an Angular and Firebase project with a public artwork gallery and a private administration app. Visitors can browse available and sold pieces. Authorized administrators manage listings through a separate Angular app that shares the same Firebase backend.

## Public gallery

The [live gallery](https://gallery-art-86aa2.web.app) runs on Firebase Hosting, which manages HTTPS. The gallery displays artworks marked available or sold. Its image endpoint checks that an artwork is still public before serving its image.

To install dependencies and build the gallery:

```sh
npm ci
npm ci --prefix functions
npm run build
```

Maintainers can deploy the gallery and Firebase resources with:

```sh
firebase deploy --project gallery-art-86aa2 --only firestore:rules,storage,functions,hosting
```

Firebase Hosting publishes `dist/gallery-art/browser`. The admin build has a separate output directory at `dist/gallery-admin/browser`.

## Private administration app

```sh
npm run start:admin:production
```

Open `http://127.0.0.1:4300`. The development server listens on the local interface and this configuration connects to production Firebase. Sign-in requires an authorized Google account with a verified email, the `admin` role, and a TOTP second factor. On first sign-in, the app guides the administrator through enrolling an authenticator and signing in again with a new code.

Firestore and Storage rules enforce these requirements on administrative operations. The `cors.json` file defines the local origins the admin app uses to read images from Storage. Keep the admin build out of Firebase Hosting.

## Development and tests

Start the Firebase emulators in one terminal. In another, use `npm start` to run the gallery against the demo project.

```sh
firebase emulators:start --project demo-gallery-art --only auth,firestore,storage,functions
npm test -- --watch=false
npm run build:admin
```

Stop the development emulators before running the rules tests, which start their own emulator instances. These tests use synthetic identities to verify public access and confirm that administrative access is denied without an authorized email or TOTP.

```sh
npm run test:rules
```
