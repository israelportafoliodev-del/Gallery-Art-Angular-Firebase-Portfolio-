import { Injectable, inject } from '@angular/core';
import { where } from 'firebase/firestore';
import { FirestoreService } from '../firebase/firestore.service';
import { Artwork } from '../models/artwork.model';

@Injectable({ providedIn: 'root' })
export class PublicArtworkService {
  private readonly firestore = inject(FirestoreService);

  list(): Promise<Artwork[]> {
    return this.firestore.getCollection<Artwork>(
      'artworks',
      [where('status', 'in', ['available', 'sold'])]
    );
  }
}
