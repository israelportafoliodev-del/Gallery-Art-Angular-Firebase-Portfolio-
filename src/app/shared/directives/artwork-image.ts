import { Directive, effect, inject, input, signal } from '@angular/core';
import { StorageService } from '../../core/firebase/storage.service';

@Directive({
  selector: 'img[appArtworkImage]',
  host: { '[src]': 'src()' }
})
export class ArtworkImage {
  readonly path = input<string | null | undefined>(null, { alias: 'appArtworkImage' });
  private readonly storage = inject(StorageService);
  protected readonly src = signal('images/no-image.svg');

  constructor() {
    effect(onCleanup => {
      const path = this.path();
      this.src.set('images/no-image.svg');
      if (!path) return;
      if (!path.startsWith('artworks/')) {
        this.src.set(path);
        return;
      }

      let active = true;
      let objectUrl: string | undefined;
      onCleanup(() => {
        active = false;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      });

      void this.storage.getImage(path).then(blob => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        this.src.set(objectUrl);
      }).catch(error => {
        if (active) console.error('No se pudo cargar la imagen de la obra:', error);
      });
    });
  }
}
