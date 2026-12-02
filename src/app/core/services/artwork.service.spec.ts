import { inject, Injector, runInInjectionContext } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { Artwork } from '../models/artwork.model';
import { FirestoreService } from '../firebase/firestore.service';
import { StorageService } from '../firebase/storage.service';
import { ArtworkService } from './artwork.service';

function setup() {
  const database = {
    getCollection: vi.fn().mockResolvedValue([]),
    addDocument: vi.fn().mockResolvedValue('work-1'),
    updateDocument: vi.fn().mockResolvedValue(undefined),
    updateAndRead: vi.fn(),
    deleteDocument: vi.fn().mockResolvedValue(undefined)
  };
  const storage = { deleteImage: vi.fn().mockResolvedValue(undefined) };
  const injector = Injector.create({ providers: [
    { provide: ArtworkService, useFactory: () => new ArtworkService() },
    { provide: FirestoreService, useValue: database },
    { provide: StorageService, useValue: storage }
  ] });

  return {
    service: runInInjectionContext(injector, () => inject(ArtworkService)),
    database,
    storage
  };
}

describe('ArtworkService', () => {
  it('usa una consulta separada para la galería pública', async () => {
    const { service, database } = setup();
    await service.getPublicArtworks();
    expect(database.getCollection).toHaveBeenCalledWith('artworks', [expect.objectContaining({ type: 'where' })]);
    await service.getArtworks();
    expect(database.getCollection).toHaveBeenLastCalledWith('artworks');
  });

  it('usa el ID reservado y conserva las referencias al reemplazar una imagen', async () => {
    const { service, database } = setup();
    const images = { thumbnail: 'artworks/work-1/thumb.webp', full: 'artworks/work-1/full.webp' };
    const data = { status: 'available', images } as Artwork;
    await service.createArtwork(data, 'work-1');
    expect(database.addDocument).toHaveBeenCalledWith('artworks', data, 'work-1');

    const replacement = { images: { ...images, full: 'artworks/work-1/replacement.webp' } };
    await service.updateArtwork('work-1', replacement);
    expect(database.updateDocument).toHaveBeenCalledWith('artworks', 'work-1', replacement);
  });

  it('conserva las referencias para reintentar si falla Storage', async () => {
    const { service, database, storage } = setup();
    const path = 'artworks/work-1/image.webp';
    const artwork = { images: { thumbnail: path, full: path } };
    database.updateAndRead.mockResolvedValueOnce(artwork)
      .mockResolvedValueOnce({ ...artwork, deletionPending: true });
    storage.deleteImage.mockRejectedValueOnce(new Error('Unavailable'));

    await expect(service.deleteArtwork('work-1')).rejects.toThrow('Unavailable');
    expect(database.deleteDocument).not.toHaveBeenCalled();

    const prepare = database.updateAndRead.mock.calls[0][2];
    expect(prepare(artwork)).toEqual({ status: 'private', deletionPending: true });
    expect(prepare({ ...artwork, deletionPending: true })).toBeUndefined();

    await service.deleteArtwork('work-1');
    expect(storage.deleteImage.mock.calls).toEqual([[path], [path]]);
    expect(database.deleteDocument).toHaveBeenCalledWith('artworks', 'work-1');
  });
});
