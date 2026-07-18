import { Component, input, output } from '@angular/core';
import { Artwork } from '../../../../../../core/models/artwork.model';

@Component({
  selector: 'app-artwork-modal',
  imports: [],
  templateUrl: './artwork-modal.html',
  styleUrl: './artwork-modal.scss'
})
export class ArtworkModal {

  artwork = input.required<Artwork>();

  close = output<void>();


  closeModal() {

    this.close.emit();

  }

}