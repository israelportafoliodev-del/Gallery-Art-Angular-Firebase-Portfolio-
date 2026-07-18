import { ArtworkCategory } from './artwork-category.type';
import { ArtworkDimensions } from './artwork-dimensions.model';
import { ArtworkStatus } from './artwork-status.type';
export interface Artwork {

  id: string;

  title: string;

  slug: string;

  description: string;

  category: ArtworkCategory;

  technique: string;

  year: number;

  dimensions: ArtworkDimensions;

  images: {
    thumbnail: string;
    full: string;
  };

  featured: boolean;

  status: ArtworkStatus;

createdAt: Date;

updatedAt: Date;

}