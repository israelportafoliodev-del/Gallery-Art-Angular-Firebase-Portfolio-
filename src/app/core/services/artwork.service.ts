import { Injectable, inject } from '@angular/core';

import { FirestoreService } from '../firebase/firestore.service';
import { StorageService } from '../firebase/storage.service';

import { where } from 'firebase/firestore';
import { Artwork } from '../models/artwork.model';

@Injectable({
  providedIn: 'root'
})
export class ArtworkService {

  private readonly firestore =
    inject(FirestoreService);

  private readonly storage =
    inject(StorageService);

  private readonly collection = 'artworks';


  async getArtworks(): Promise<Artwork[]> {

    return this.firestore.getCollection<Artwork>(
      this.collection
    );

  }


  getPublicArtworks(): Promise<Artwork[]> {
    return this.firestore.getCollection<Artwork>(
      this.collection,
      [where('status', 'in', ['available', 'sold'])]
    );
  }

  async getArtworkById(
    id: string
  ): Promise<Artwork | null> {

    if (!id) return null;

    return this.firestore.getDocumentById<Artwork>(
      this.collection,
      id
    );

  }


  async createArtwork(
    data: Omit<
      Artwork,
      'id' | 'createdAt' | 'updatedAt'
    >,
    id?: string
  ): Promise<string> {

    return this.firestore.addDocument(
      this.collection,
      data,
      id
    );

  }


  async updateArtwork(

    id: string,

    data: Omit<
      Partial<Artwork>,
      'id' | 'createdAt' | 'updatedAt'
    >

  ): Promise<void> {

    if (!id) {

      throw new Error(
        'No se proporcionó el ID de la obra'
      );

    }

    await this.firestore.updateDocument<Artwork>(
      this.collection,
      id,
      data
    );

  }


  async deleteArtwork(id: string): Promise<void> {
    const artwork = await this.firestore.updateAndRead<Artwork>(this.collection, id, current =>
      current.deletionPending ? undefined : { status: 'private', deletionPending: true }
    );
    if (!artwork) return;

    const images = typeof artwork.images === 'string'
      ? [artwork.images]
      : [artwork.images?.thumbnail, artwork.images?.full];

    const paths = [...new Set(images.filter((path): path is string => !!path))];

    await Promise.all(paths.map(path => this.storage.deleteImage(path)));
    await this.firestore.deleteDocument(this.collection, id);
  }
}
