import { Component, input, output } from '@angular/core';
import { Artwork } from '../../../../../../core/models/artwork.model';

@Component({
  selector: 'app-artwork-card',
  standalone: true,
  imports: [],
  templateUrl: './artwork-card.html',
  styleUrl: './artwork-card.scss'
})
export class ArtworkCard {

  artwork = input.required<Artwork>();

  selected = output<Artwork>();

  openArtwork() {
    this.selected.emit(this.artwork());
  }

}