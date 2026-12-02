import { ArtworkCategory } from './artwork-category.type';
import { ArtworkDimensions } from './artwork-dimensions.model';
import { ArtworkImages } from './artwork-images.model';
import { ArtworkStatus } from './artwork-status.type';


export interface Artwork {

  id: string;

  title: string;

  description: string;

  category: ArtworkCategory;

  technique: string;

  year: number;

  dimensions: ArtworkDimensions;

  images: ArtworkImages;

  featured: boolean;

  status: ArtworkStatus;

  deletionPending?: boolean;

  createdAt?: Date;

  updatedAt?: Date;

}