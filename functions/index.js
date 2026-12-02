import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { onRequest } from 'firebase-functions/v2/https';
import { pipeline } from 'node:stream/promises';

initializeApp({
  storageBucket: process.env.FUNCTIONS_EMULATOR === 'true'
    ? 'demo-gallery-art.appspot.com'
    : 'gallery-art-86aa2.firebasestorage.app'
});

export const artworkImage = onRequest(async (request, response) => {
  response.set('Cache-Control', 'no-store');
  response.set('X-Content-Type-Options', 'nosniff');

  if (request.method !== 'GET') {
    response.set('Allow', 'GET').sendStatus(405);
    return;
  }

  const { id, filename } = request.query;
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(id) ||
      typeof filename !== 'string' || !/^[A-Za-z0-9_.-]{1,160}$/.test(filename)) {
    response.sendStatus(404);
    return;
  }

  const path = `artworks/${id}/${filename}`;

  try {
    const artwork = (await getFirestore().doc(`artworks/${id}`).get()).data();
    if (!artwork || !['available', 'sold'].includes(artwork.status) ||
        (artwork.images?.thumbnail !== path && artwork.images?.full !== path)) {
      response.sendStatus(404);
      return;
    }

    const file = getStorage().bucket().file(path);
    const [metadata] = await file.getMetadata();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(metadata.contentType)) {
      response.sendStatus(404);
      return;
    }

    response.type(metadata.contentType);
    await pipeline(file.createReadStream(), response);
  } catch (error) {
    if (response.destroyed || response.headersSent) return;
    if (Number(error.code) === 404) {
      response.sendStatus(404);
      return;
    }
    console.error('No se pudo servir la imagen de la obra:', error);
    response.sendStatus(503);
  }
});
