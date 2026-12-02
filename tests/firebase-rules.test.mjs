import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { deleteApp, initializeApp } from 'firebase/app';
import { collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs,
  getFirestore, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { connectStorageEmulator, deleteObject, getBytes, getStorage, ref, uploadBytes } from 'firebase/storage';

const projectId = 'demo-gallery-art';

async function publicImage(id, filename) {
  const params = new URLSearchParams({ id, filename });
  return fetch(`http://127.0.0.1:5001/${projectId}/us-central1/artworkImage?${params}`);
}

function client(name, token) {
  const app = initializeApp({
    projectId,
    apiKey: 'demo-api-key',
    storageBucket: projectId + '.appspot.com'
  }, name);
  const db = getFirestore(app);
  const storage = getStorage(app);
  const options = token ? { mockUserToken: token } : {};
  connectFirestoreEmulator(db, '127.0.0.1', 8080, options);
  connectStorageEmulator(storage, '127.0.0.1', 9199, options);
  return { app, db, storage };
}

test('Firestore y Storage aplican la visibilidad y el rol al ciclo de una obra', async () => {
  const visitor = client('visitor');
  const member = client('member', { sub: 'member' });
  const adminEmail = 'israel.portafolio.dev@gmail.com';
  const oneFactor = client('one-factor', {
    sub: 'one-factor', admin: true, email: adminEmail, email_verified: true
  });
  const wrongEmail = client('wrong-email', {
    sub: 'wrong-email', admin: true, email: 'wrong@example.test', email_verified: true,
    firebase: { sign_in_provider: 'google.com', sign_in_second_factor: 'totp' }
  });
  const admin = client('admin', {
    sub: 'admin', admin: true, email: adminEmail, email_verified: true,
    firebase: { sign_in_provider: 'google.com', sign_in_second_factor: 'totp' }
  });
  const id = randomUUID();
  const path = 'artworks/' + id + '/image.webp';
  const replacement = 'artworks/' + id + '/replacement.webp';
  const original = new Uint8Array([1, 2, 3]);
  const metadata = { contentType: 'image/webp' };
  const artwork = { status: 'available', images: { full: path, thumbnail: path } };
  const adminDoc = doc(admin.db, 'artworks', id);
  const adminFile = ref(admin.storage, path);
  const adminReplacement = ref(admin.storage, replacement);
  const visitorDoc = doc(visitor.db, 'artworks', id);
  const visitorFile = ref(visitor.storage, path);
  const visitorReplacement = ref(visitor.storage, replacement);

  try {
    await assert.rejects(setDoc(doc(member.db, 'artworks', id), artwork), { code: 'permission-denied' });
    for (const unauthorized of [oneFactor, wrongEmail]) {
      await assert.rejects(setDoc(doc(unauthorized.db, 'artworks', id), artwork), { code: 'permission-denied' });
      await assert.rejects(uploadBytes(ref(unauthorized.storage, path), original, metadata), { code: 'storage/unauthorized' });
    }
    await assert.rejects(uploadBytes(ref(member.storage, path), original, metadata), { code: 'storage/unauthorized' });
    await assert.rejects(uploadBytes(adminFile, original, { ...metadata, contentType: 'text/plain' }), { code: 'storage/unauthorized' });
    await assert.rejects(uploadBytes(adminFile, new Uint8Array(2 * 1024 * 1024 + 1), metadata), { code: 'storage/unauthorized' });
    await uploadBytes(adminFile, original, metadata);
    await setDoc(adminDoc, artwork);

    const publicWorks = query(collection(visitor.db, 'artworks'), where('status', 'in', ['available', 'sold']));
    assert.ok((await getDocs(publicWorks)).docs.some(work => work.id === id));
    await assert.rejects(getDocs(collection(visitor.db, 'artworks')), { code: 'permission-denied' });
    await assert.rejects(getBytes(visitorFile), { code: 'storage/unauthorized' });
    const publicResponse = await publicImage(id, 'image.webp');
    assert.equal(publicResponse.status, 200);
    assert.equal(publicResponse.headers.get('cache-control'), 'no-store');
    assert.deepEqual(new Uint8Array(await publicResponse.arrayBuffer()), original);

    await uploadBytes(adminReplacement, original, metadata);
    await assert.rejects(getBytes(visitorReplacement), { code: 'storage/unauthorized' });
    assert.equal((await publicImage(id, 'replacement.webp')).status, 404);
    await updateDoc(adminDoc, { images: { thumbnail: replacement, full: replacement }, status: 'sold' });
    await assert.rejects(getBytes(visitorFile), { code: 'storage/unauthorized' });
    assert.equal((await publicImage(id, 'image.webp')).status, 404);
    assert.equal((await publicImage(id, 'replacement.webp')).status, 200);
    await deleteObject(adminFile);

    await updateDoc(adminDoc, { status: 'private' });
    assert.ok(!(await getDocs(publicWorks)).docs.some(work => work.id === id));
    await assert.rejects(getDoc(visitorDoc), { code: 'permission-denied' });
    await assert.rejects(getDoc(doc(member.db, 'artworks', id)), { code: 'permission-denied' });
    await assert.rejects(getBytes(visitorReplacement), { code: 'storage/unauthorized' });
    assert.equal((await publicImage(id, 'replacement.webp')).status, 404);
    assert.deepEqual(new Uint8Array(await getBytes(adminReplacement)), original);

    await updateDoc(adminDoc, { deletionPending: true });
    await assert.rejects(updateDoc(adminDoc, { status: 'available' }), { code: 'permission-denied' });
    await deleteObject(adminReplacement);
    await deleteDoc(adminDoc);
    assert.equal((await getDoc(adminDoc)).exists(), false);
  } finally {
    await Promise.allSettled([deleteObject(adminFile), deleteObject(adminReplacement)]);
    const remaining = await getDoc(adminDoc);
    if (remaining.exists()) {
      if (!remaining.data().deletionPending) await updateDoc(adminDoc, { status: 'private', deletionPending: true });
      await deleteDoc(adminDoc);
    }
    await Promise.all([visitor, member, oneFactor, wrongEmail, admin].map(({ app }) => deleteApp(app)));
  }
});
