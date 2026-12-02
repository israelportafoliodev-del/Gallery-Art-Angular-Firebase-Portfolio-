import {
  Component,
  OnDestroy
} from '@angular/core';

import {
  Router,
  RouterLink
} from '@angular/router';

import { FormsModule } from '@angular/forms';

import { Artwork } from '../../../../../core/models/artwork.model';

import { StorageService } from '../../../../../core/firebase/storage.service';
import { ArtworkService } from '../../../../../core/services/artwork.service';
import { NotificationService } from '../../../../../core/services/notification.service';


@Component({
  selector: 'app-new-work',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink
  ],
  templateUrl: './new-work.html',
  styleUrl: './new-work.scss'
})
export class NewWork implements OnDestroy {

  selectedFile?: File;

  imagePreview?: string;

  artwork =
    this.createEmptyArtwork();


  constructor(

    private readonly storageService:
      StorageService,

    private readonly artworkService:
      ArtworkService,

    private readonly notification:
      NotificationService,

    private readonly router:
      Router

  ) {}


  ngOnDestroy(): void {

    this.revokeImagePreview();

  }


  async saveWork(): Promise<void> {

    if (!this.selectedFile) {

      this.notification.error(
        'Seleccione una imagen'
      );

      return;

    }


    const artworkId = crypto.randomUUID();
    let committed = false;
    let uploadedImageUrl:
      string | undefined;


    try {

      const fileName =
        this.createStorageFileName(
          this.selectedFile
        );


      uploadedImageUrl =
        await this.storageService.uploadImage(

          this.selectedFile,

          `artworks/${artworkId}/${fileName}`

        );


      const newArtwork = {

        ...this.artwork,

        images: {

          thumbnail:
            uploadedImageUrl,

          full:
            uploadedImageUrl

        }

      };


      await this.artworkService.createArtwork(
        newArtwork,
        artworkId
      );
      committed = true;


      this.notification.success(
        'Obra guardada correctamente'
      );


      await this.router.navigate([
        '/admin/works'
      ]);


    } catch (error) {

      console.error(
        'Error guardando obra:',
        error
      );


      /*
       * Si la imagen ya fue subida pero
       * Firestore falló, intentamos
       * eliminar la imagen huérfana.
       */
      if (uploadedImageUrl && !committed) {

        try {

          await this.storageService.deleteImage(
            uploadedImageUrl
          );

        } catch (cleanupError) {

          console.error(
            'No se pudo limpiar la imagen después del error:',
            cleanupError
          );

        }

      }


      this.notification.error(
        'Error al guardar la obra'
      );

    }

  }


  onFileSelected(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;


    if (
      !input.files ||
      input.files.length === 0
    ) {

      return;

    }


    this.revokeImagePreview();


    this.selectedFile =
      input.files[0];


    this.imagePreview =
      URL.createObjectURL(
        this.selectedFile
      );

  }


  resetForm(): void {

    this.revokeImagePreview();


    this.artwork =
      this.createEmptyArtwork();


    this.selectedFile =
      undefined;

  }


  private revokeImagePreview(): void {

    if (!this.imagePreview) {

      return;

    }


    URL.revokeObjectURL(
      this.imagePreview
    );


    this.imagePreview =
      undefined;

  }


  private createStorageFileName(
    file: File
  ): string {

    const extension =
      file.name
        .split('.')
        .pop()
        ?.toLowerCase();


    const safeExtension =
      extension || 'jpg';


    return (
      `${Date.now()}-${crypto.randomUUID()}.${safeExtension}`
    );

  }


  private createEmptyArtwork():
    Omit<
      Artwork,
      'id' |
      'createdAt' |
      'updatedAt'
    > {

    return {

      title: '',

      description: '',

      category: 'painting',

      technique: '',

      year:
        new Date().getFullYear(),

      dimensions: {

        width: 0,

        height: 0,

        unit: 'cm'

      },

      images: {

        thumbnail: '',

        full: ''

      },

      featured: false,

      status: 'available'

    };

  }

}