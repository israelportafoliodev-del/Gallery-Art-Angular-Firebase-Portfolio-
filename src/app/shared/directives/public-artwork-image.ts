import { computed, Directive, input } from '@angular/core';
import { environment } from '../../../environments/environment';

@Directive({ selector: 'img[appPublicArtworkImage]', host: { '[src]': 'src()' } })
export class PublicArtworkImage {
  readonly path = input<string | null | undefined>(null, { alias: 'appPublicArtworkImage' });
  protected readonly src = computed(() => {
    const path = this.path();
    if (!path) return 'images/no-image.svg';
    if (!path.startsWith('artworks/')) return path;
    const [, id, filename] = path.split('/');
    const base = environment.production
      ? '/api/artwork-image'
      : 'http://127.0.0.1:5001/demo-gallery-art/us-central1/artworkImage';
    return base + '?' + new URLSearchParams({ id, filename });
  });
}
