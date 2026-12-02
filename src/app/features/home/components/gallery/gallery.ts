import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';

import { PublicArtworkService } from '../../../../core/services/public-artwork.service';

import { ArtworkCardComponent } from './components/artwork-card/artwork-card.component';
import { ArtworkModal } from './components/artwork-modal/artwork-modal.component';

import { Artwork } from '../../../../core/models/artwork.model';
import { ArtworkCategory } from '../../../../core/models/artwork-category.type';


@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [
    ArtworkCardComponent,
    ArtworkModal
  ],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss'
})
export class Gallery implements OnInit {

  artworks: Artwork[] = [];

  filteredArtworks: Artwork[] = [];

  selectedCategory: ArtworkCategory | 'all' = 'all';

  searchText = '';

  selectedArtwork?: Artwork;

  loading = true;
  loadError = false;

  /*
   * false = vista de destacadas
   * true  = vista de todas
   */
  showAllWorks = false;


  constructor(
    private readonly artworkService: PublicArtworkService,
    private readonly cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {
    void this.loadArtworks();
  }

  async loadArtworks(): Promise<void> {

    try {

      this.loading = true;
      this.loadError = false;


      const artworks =
        await this.artworkService.list();


      /*
       * Las destacadas siempre quedan primero.
       * Dentro de cada grupo se ordenan
       * de más reciente a más antigua.
       */
      this.artworks =
        artworks.sort(

          (a, b) => {

            if (a.featured && !b.featured) {

              return -1;

            }


            if (!a.featured && b.featured) {

              return 1;

            }


            return (
              (b.year ?? 0) -
              (a.year ?? 0)
            );

          }

        );


      this.applyFilters();


    } catch (error) {
      this.loadError = true;

      console.error(
        'Error cargando galería:',
        error
      );


    } finally {

      this.loading = false;

      this.cdr.detectChanges();

    }

  }


  openArtwork(
    artwork: Artwork
  ): void {

    this.selectedArtwork = artwork;

  }


  closeModal(): void {

    this.selectedArtwork = undefined;

  }


  nextArtwork(): void {

    if (
      !this.selectedArtwork ||
      !this.filteredArtworks.length
    ) {

      return;

    }


    const index =
      this.filteredArtworks.findIndex(

        artwork =>
          artwork.id ===
          this.selectedArtwork?.id

      );


    if (index === -1) {

      return;

    }


    this.selectedArtwork =
      this.filteredArtworks[

        (index + 1) %
        this.filteredArtworks.length

      ];

  }


  previousArtwork(): void {

    if (
      !this.selectedArtwork ||
      !this.filteredArtworks.length
    ) {

      return;

    }


    const index =
      this.filteredArtworks.findIndex(

        artwork =>
          artwork.id ===
          this.selectedArtwork?.id

      );


    if (index === -1) {

      return;

    }


    this.selectedArtwork =
      this.filteredArtworks[

        (
          index -
          1 +
          this.filteredArtworks.length
        )

        %

        this.filteredArtworks.length

      ];

  }


  filterBy(
    category: ArtworkCategory | 'all'
  ): void {

    this.selectedCategory =
      category;

    this.applyFilters();

  }


  toggleWorksView(): void {

    this.showAllWorks =
      !this.showAllWorks;

    this.selectedCategory =
      'all';

    this.searchText =
      '';

    this.applyFilters();

  }


  search(
    event: Event
  ): void {

    const input =
      event.target as HTMLInputElement;


    this.searchText =
      input.value
        .toLowerCase();


    this.applyFilters();

  }


  private applyFilters(): void {

    const search =
      this.searchText
        .trim()
        .toLowerCase();


    const hasCategoryFilter =
      this.selectedCategory !== 'all';


    const hasSearch =
      search.length > 0;


    /*
     * VISTA DESTACADAS
     *
     * Cuando:
     *
     * - No estamos viendo todas.
     * - No hay categoría seleccionada.
     * - No hay búsqueda.
     *
     * Mostramos únicamente destacadas.
     */
    if (
      !this.showAllWorks &&
      !hasCategoryFilter &&
      !hasSearch
    ) {

      this.filteredArtworks =
        this.artworks.filter(

          artwork =>
            artwork.featured === true

        );


      return;

    }


    /*
     * VISTA TODAS
     *
     * También se utiliza cuando:
     *
     * - Se pulsa "Todas".
     * - Se selecciona una categoría.
     * - Se realiza una búsqueda.
     *
     * En estos casos pueden aparecer
     * obras destacadas y no destacadas.
     */
    this.filteredArtworks =
      this.artworks.filter(

        artwork => {

          const matchesCategory =

            this.selectedCategory === 'all'

            ||

            artwork.category ===
            this.selectedCategory;


          const matchesSearch =

            !search

            ||

            artwork.title
              ?.toLowerCase()
              .includes(search)

            ||

            artwork.technique
              ?.toLowerCase()
              .includes(search)

            ||

            artwork.year
              ?.toString()
              .includes(search);


          return (

            matchesCategory &&

            matchesSearch

          );

        }

      );

  }

}
