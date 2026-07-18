import { Injectable } from '@angular/core';

import { ARTWORKS } from '../data/artworks.mock';

@Injectable({
  providedIn: 'root'
})
export class ArtworkService {

  getArtworks() {
    return ARTWORKS;
  }

}