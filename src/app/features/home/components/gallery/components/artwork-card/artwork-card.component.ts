import { PublicArtworkImage } from '../../../../../../shared/directives/public-artwork-image';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output
} from '@angular/core';

import { Artwork } from '../../../../../../core/models/artwork.model';


@Component({
  selector: 'app-artwork-card',
  standalone: true,
  imports: [PublicArtworkImage,],
  templateUrl: './artwork-card.html',
  styleUrl: './artwork-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArtworkCardComponent {


  artwork = input.required<Artwork>();


  selected = output<Artwork>();


  openArtwork(): void {

    const artwork = this.artwork();

    this.selected.emit(artwork);

  }


  onKeyDown(event: KeyboardEvent): void {

    if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {

      event.preventDefault();

      this.openArtwork();

    }

  }


  onImageError(event: Event): void {

    const img = event.target as HTMLImageElement;

    img.onerror = null;

    img.src = 'images/no-image.svg';

  }


}
