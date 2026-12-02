import { ArtworkImage } from '../../../../shared/directives/artwork-image';
import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ArtworkService } from '../../../../core/services/artwork.service';
import { Artwork } from '../../../../core/models/artwork.model';

import { ConfirmService } from '../../../../core/services/confirm.service';
import { NotificationService } from '../../../../core/services/notification.service';


@Component({
  selector: 'app-works',
  standalone: true,
  imports: [ArtworkImage,
    RouterLink,
    FormsModule
  ],
  templateUrl: './works.html',
  styleUrl: './works.scss'
})
export class Works implements OnInit {

  artworks: Artwork[] = [];

  filteredWorks: Artwork[] = [];

  searchTerm = '';


  constructor(
    private readonly artworkService: ArtworkService,
    private readonly confirmService: ConfirmService,
    private readonly notificationService: NotificationService,
    private readonly cdr: ChangeDetectorRef
  ) {}


  async ngOnInit(): Promise<void> {

    await this.loadWorks();

  }


  private async loadWorks(): Promise<void> {

    try {

      const data =
        await this.artworkService.getArtworks();


      this.artworks = data;

      this.filteredWorks = [
        ...this.artworks
      ];


    } catch (error) {

      console.error(
        'Error cargando obras:',
        error
      );


      this.notificationService.error(
        'No se pudieron cargar las obras'
      );


    } finally {

      this.cdr.detectChanges();

    }

  }


  searchWorks(): void {

    const value =
      this.searchTerm
        .toLowerCase()
        .trim();


    if (!value) {

      this.filteredWorks = [
        ...this.artworks
      ];

      return;

    }


    this.filteredWorks =
      this.artworks.filter(artwork => {

        return (

          (artwork.title ?? '')
            .toLowerCase()
            .includes(value)

          ||

          (artwork.description ?? '')
            .toLowerCase()
            .includes(value)

          ||

          (artwork.category ?? '')
            .toLowerCase()
            .includes(value)

          ||

          (artwork.technique ?? '')
            .toLowerCase()
            .includes(value)

          ||

          (artwork.status ?? '')
            .toLowerCase()
            .includes(value)

          ||

          String(artwork.year ?? '')
            .includes(value)

        );

      });

  }


  async deleteArtwork(
    id: string
  ): Promise<void> {

    const confirmDelete =
      await this.confirmService.confirm({

        title: 'Eliminar obra',

        message:
          '¿Estás seguro de eliminar esta obra? Esta acción no se puede deshacer.',

        confirmText: 'Eliminar',

        cancelText: 'Cancelar'

      });


    if (!confirmDelete) {

      return;

    }


    try {

      const artwork =
        this.artworks.find(
          item =>
            item.id === id
        );


      if (!artwork) {

        this.notificationService.error(
          'No se encontró la obra'
        );

        return;

      }


      await this.artworkService.deleteArtwork(
        id
      );


      this.artworks =
        this.artworks.filter(
          item =>
            item.id !== id
        );


      this.filteredWorks =
        this.filteredWorks.filter(
          item =>
            item.id !== id
        );


      this.notificationService.success(
        'Obra eliminada correctamente'
      );


      this.cdr.detectChanges();


    } catch (error) {
      await this.ngOnInit();

      console.error(
        'Error eliminando obra:',
        error
      );


      this.notificationService.error(
        'No se completó el borrado. Puedes reintentar desde la lista.'
      );

    }

  }


  async toggleFeatured(
    artwork: Artwork
  ): Promise<void> {

    const newValue =
      !artwork.featured;


    if (newValue) {

      const featuredCount =
        this.artworks.filter(
          item =>
            item.featured
        ).length;


      if (featuredCount >= 6) {

        this.notificationService.error(
          'Solo puedes tener 6 obras destacadas'
        );

        return;

      }

    }


    try {

      await this.artworkService.updateArtwork(

        artwork.id,

        {
          featured: newValue
        }

      );


      artwork.featured =
        newValue;


      this.notificationService.success(

        newValue

          ? 'Obra marcada como destacada'

          : 'Obra quitada de destacadas'

      );


      this.cdr.detectChanges();


    } catch (error) {

      console.error(
        'Error actualizando destacada:',
        error
      );


      this.notificationService.error(
        'No se pudo actualizar la obra'
      );

    }

  }


  async changeStatus(
    artwork: Artwork,
    event: Event
  ): Promise<void> {

    const select =
      event.target as HTMLSelectElement;


    const status =
      select.value as Artwork['status'];


    try {

      await this.artworkService.updateArtwork(

        artwork.id,

        {
          status
        }

      );


      artwork.status =
        status;


      this.notificationService.success(
        'Estado actualizado'
      );


      this.cdr.detectChanges();


    } catch (error) {

      console.error(
        'Error actualizando estado:',
        error
      );


      select.value = artwork.status;
      this.notificationService.error(
        'No se pudo actualizar el estado'
      );

    }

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
