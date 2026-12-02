import { PublicArtworkImage } from '../../../../../../shared/directives/public-artwork-image';
import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  output,
  OnInit,
  OnDestroy,
  Renderer2,
  Inject
} from '@angular/core';

import {
  DOCUMENT
} from '@angular/common';

import { Artwork } from '../../../../../../core/models/artwork.model';


@Component({
  selector: 'app-artwork-modal',
  standalone: true,
  imports: [PublicArtworkImage,],
  templateUrl: './artwork-modal.html',
  styleUrl: './artwork-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArtworkModal implements OnInit, OnDestroy {


  artwork = input.required<Artwork>();


  closed = output<void>();

  next = output<void>();

  previous = output<void>();


  constructor(

    private readonly renderer: Renderer2,

    @Inject(DOCUMENT)
    private readonly document: Document

  ) {}


  ngOnInit(): void {

    this.renderer.setStyle(
      this.document.body,
      'overflow',
      'hidden'
    );

    this.renderer.setStyle(
      this.document.documentElement,
      'overflow',
      'hidden'
    );

  }


  ngOnDestroy(): void {

    this.renderer.removeStyle(
      this.document.body,
      'overflow'
    );

    this.renderer.removeStyle(
      this.document.documentElement,
      'overflow'
    );

  }


  closeModal(): void {

    this.closed.emit();

  }


  @HostListener('document:keydown.escape')
  handleEscape(): void {

    this.closeModal();

  }


  @HostListener('document:keydown.arrowright')
  handleNext(): void {

    this.next.emit();

  }


  @HostListener('document:keydown.arrowleft')
  handlePrevious(): void {

    this.previous.emit();

  }


  onImageError(event: Event): void {

    const img =
      event.target as HTMLImageElement;

    img.onerror = null;

    img.src =
      'images/no-image.svg';

  }

}
