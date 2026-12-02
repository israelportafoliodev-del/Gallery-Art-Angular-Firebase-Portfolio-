import { ArtworkImage } from '../../../../../shared/directives/artwork-image';
import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { ArtworkService } from '../../../../../core/services/artwork.service';
import { Artwork } from '../../../../../core/models/artwork.model';
import { StorageService } from '../../../../../core/firebase/storage.service';
import { NotificationService } from '../../../../../core/services/notification.service';


@Component({
  selector: 'app-edit-work',
  standalone: true,
  imports: [ArtworkImage,
    FormsModule,
    CommonModule,
    RouterLink
  ],
  templateUrl: './edit-work.html',
  styleUrl: './edit-work.scss'
})
export class EditWork implements OnInit, OnDestroy {

  artwork: Artwork | null = null;
  loadError = false;

  id = '';

  selectedFile?: File;

  imagePreview?: string;


  constructor(

    private readonly cdr: ChangeDetectorRef,

    private readonly route:
      ActivatedRoute,

    private readonly router:
      Router,

    private readonly artworkService:
      ArtworkService,

    private readonly storageService:
      StorageService,

    private readonly notificationService:
      NotificationService

  ) {}


  async ngOnInit(): Promise<void> {

    this.id =
      this.route.snapshot.paramMap.get('id') ?? '';


    if (!this.id) {

      this.notificationService.error(
        'No se encontró la obra'
      );


      await this.router.navigate([
        '/admin/works'
      ]);


      return;

    }


    await this.loadArtwork();

  }


  ngOnDestroy(): void {

    this.revokeImagePreview();

  }


  private async loadArtwork(): Promise<void> {

    try {

      const result =
        await this.artworkService.getArtworkById(
          this.id
        );


      if (!result) {

        this.notificationService.error(
          'La obra no existe'
        );


        await this.router.navigate([
          '/admin/works'
        ]);


        return;

      }


      this.artwork =
        result;

    } catch (error) {

      console.error(
        'Error cargando obra:',
        error
      );


      this.notificationService.error(
        'No se pudo cargar la obra'
      );
      this.loadError = true;
    } finally {
      this.cdr.markForCheck();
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


  async saveChanges(): Promise<void> {

    if (!this.artwork) {

      return;

    }


    let committed = false;
    let newImageUrl:
      string | undefined;


    try {

      const oldImages = {

        thumbnail:
          this.artwork.images?.thumbnail || '',

        full:
          this.artwork.images?.full || ''

      };


      if (this.artwork.deletionPending) {
        this.notificationService.error('La obra tiene un borrado pendiente');
        return;
      }

      if (this.artwork.status === 'private' &&
          [oldImages.thumbnail, oldImages.full].some(path => path && !path.startsWith(`artworks/${this.id}/`))) {
        this.notificationService.error('Migra la imagen antigua antes de guardar la obra como privada');
        return;
      }


      /*
       * Si se seleccionó una nueva imagen,
       * primero la subimos a Storage.
       */
      if (this.selectedFile) {

        const fileName =
          this.createStorageFileName(
            this.selectedFile
          );


        newImageUrl =
          await this.storageService.uploadImage(

            this.selectedFile,

            `artworks/${this.id}/${fileName}`

          );

      }


      /*
       * Actualizamos Firestore.
       */
      await this.artworkService.updateArtwork(

        this.id,

        {

          title:
            this.artwork.title,

          description:
            this.artwork.description,

          category:
            this.artwork.category,

          technique:
            this.artwork.technique,

          year:
            this.artwork.year,

          dimensions:
            this.artwork.dimensions,

          images: newImageUrl
            ? { thumbnail: newImageUrl, full: newImageUrl }
            : oldImages,

          featured:
            this.artwork.featured,

          status:
            this.artwork.status

        }

      );

      committed = true;

      /*
       * Firestore se actualizó correctamente.
       *
       * Ahora sí podemos eliminar las
       * imágenes anteriores.
       */
      if (
        this.selectedFile &&
        newImageUrl
      ) {

        const imagesToDelete =
          [
            oldImages.thumbnail,
            oldImages.full
          ].filter(
            (url, index, array) =>
              url &&
              array.indexOf(url) === index
          );


        for (
          const imageUrlToDelete
          of imagesToDelete
        ) {

          /*
           * Nunca intentamos eliminar
           * la imagen nueva.
           */
          if (
            imageUrlToDelete ===
            newImageUrl
          ) {

            continue;

          }


          try {

            await this.storageService.deleteImage(
              imageUrlToDelete
            );

          } catch (imageError) {

            console.warn(
              'No se pudo eliminar una imagen anterior:',
              imageError
            );

          }

        }

      }


      this.notificationService.success(
        'Obra actualizada correctamente'
      );


      await this.router.navigate([
        '/admin/works'
      ]);

    } catch (error) {

      console.error(
        'Error actualizando obra:',
        error
      );


      /*
       * Si subimos una imagen nueva pero
       * Firestore falló, intentamos eliminar
       * la imagen nueva para evitar archivos
       * huérfanos en Storage.
       */
      if (newImageUrl && !committed) {

        try {

          await this.storageService.deleteImage(
            newImageUrl
          );

        } catch (cleanupError) {

          console.error(
            'No se pudo limpiar la nueva imagen después del error:',
            cleanupError
          );

        }

      }


      this.notificationService.error(
        'No se pudo actualizar la obra'
      );

    }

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


  imageError(
    event: Event
  ): void {

    const img =
      event.target as HTMLImageElement;


    img.onerror = null;


    img.src =
      'images/no-image.svg';

  }

}
