import { ArtworkImage } from '../../../../shared/directives/artwork-image';
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { ArtworkService } from '../../../../core/services/artwork.service';
import { Artwork } from '../../../../core/models/artwork.model';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ArtworkImage,
    RouterLink,
    DatePipe
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {


  artworks: Artwork[] = [];

  latestWorks: Artwork[] = [];

  featuredArtworks: Artwork[] = [];


  totalWorks = 0;

  featuredWorks = 0;

  totalCategories = 0;

  soldWorks = 0;


  currentDate = new Date();


  constructor(
    private readonly artworkService: ArtworkService,
    private readonly cdr: ChangeDetectorRef
  ) {}


  async ngOnInit(): Promise<void> {

    await this.loadDashboardData();

  }


  private async loadDashboardData(): Promise<void> {

    try {

      const data =
        await this.artworkService.getArtworks();


      this.artworks = data;


      this.calculateStatistics();


      this.loadLatestWorks();


      this.cdr.detectChanges();


    } catch (error) {

      console.error(
        'Error cargando dashboard:',
        error
      );

    }

  }


  private calculateStatistics(): void {


    this.totalWorks =
      this.artworks.length;


    this.featuredWorks =
      this.artworks.filter(
        artwork =>
          artwork.featured === true
      ).length;


    this.featuredArtworks =
      this.artworks
        .filter(
          artwork =>
            artwork.featured === true
        )
        .slice(0, 6);


    this.totalCategories =
      new Set(

        this.artworks
          .map(
            artwork =>
              artwork.category
          )
          .filter(Boolean)

      ).size;


    this.soldWorks =
      this.artworks.filter(
        artwork =>
          artwork.status === 'sold'
      ).length;

  }


  private loadLatestWorks(): void {

    this.latestWorks =
      [...this.artworks]
        .sort(
          (a, b) =>
            b.year - a.year
        )
        .slice(0, 5);

  }


  imageError(event: Event): void {

    const img =
      event.target as HTMLImageElement;


    img.onerror = null;


    img.src =
      'images/no-image.svg';

  }

}
