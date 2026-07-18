import { Component, inject } from '@angular/core';
import { ArtworkService } from '../../../../core/models/services/artwork.service';
import { ArtworkCard } from './components/artwork-card/artwork-card.component';
import { ArtworkModal } from './components/artwork-modal/artwork-modal.component';
import { Artwork } from '../../../../core/models/artwork.model';


@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [
    ArtworkCard,
    ArtworkModal
  ],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss'
})
export class Gallery {

  private artworkService = inject(ArtworkService);

  artworks = this.artworkService.getArtworks();

  selectedArtwork?: Artwork;

  openModal(artwork: Artwork) {
    this.selectedArtwork = artwork;
  }

  closeModal() {
    this.selectedArtwork = undefined;
  }
}