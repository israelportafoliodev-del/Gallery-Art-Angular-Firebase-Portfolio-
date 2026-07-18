import { Artwork } from '../artwork.model';

export const ARTWORKS: Artwork[] = [

  {
    id: '1',
    title: 'Fragmentos del alma',
    slug: 'fragmentos-del-alma',
    description: 'Una obra sobre la memoria y la identidad.',
    category: 'painting',
    technique: 'Óleo sobre lienzo',
    year: 2026,

    dimensions: {
      width: 80,
      height: 60,
      unit: 'cm'
    },

    images: {
      thumbnail: '/images/gallery/obra1.JPG',
      full: '/images/gallery/obra1.JPG'
    },
    featured: true,
    status: 'available',

    createdAt: new Date(),
    updatedAt: new Date()
  },


  {
    id: '2',
    title: 'Silencio interior',
    slug: 'silencio-interior',
    description: 'Exploración de emociones a través de la materia.',
    category: 'drawing',
    technique: 'Carboncillo sobre papel',
    year: 2025,

    dimensions: {
      width: 50,
      height: 70,
      unit: 'cm'
    },

    images: {
      thumbnail: '/images/gallery/obra2.JPG',
      full: '/images/gallery/obra2.JPG'
    },

    featured: false,
    status: 'available',

    createdAt: new Date(),
    updatedAt: new Date()
  }

];