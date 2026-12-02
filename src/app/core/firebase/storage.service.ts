import { Injectable } from '@angular/core';

import {
  deleteObject,
  getBlob,
  getStorage,
  ref,
  uploadBytes
} from 'firebase/storage';

import { app } from './firebase.config';


@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private readonly storage =
    getStorage(app);

  private readonly allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  private readonly maxFileSize =
    2 * 1024 * 1024;


  async uploadImage(
    file: File,
    path: string
  ): Promise<string> {

    this.validateFile(file);


    const cleanPath =
      path.trim();


    if (!cleanPath) {

      throw new Error(
        'La ruta de almacenamiento es obligatoria'
      );

    }


    try {

      const storageRef =
        ref(
          this.storage,
          cleanPath
        );


      await uploadBytes(storageRef, file, {
        contentType: file.type
      });
      return cleanPath;

    } catch (error) {

      console.error(
        'Error subiendo imagen:',
        error
      );

      throw error;

    }

  }


  getImage(path: string): Promise<Blob> {
    return getBlob(ref(this.storage, path));
  }

  async deleteImage(
    imagePath: string
  ): Promise<void> {

    const cleanPath =
      imagePath.trim();


    if (!cleanPath) {

      throw new Error(
        'La ruta de imagen es obligatoria'
      );

    }


    try {

      const storagePath =
        this.extractStoragePath(
          cleanPath
        );


      const imageRef =
        ref(
          this.storage,
          storagePath
        );


      await deleteObject(
        imageRef
      );

    } catch (error) {
      if ((error as { code?: string }).code === 'storage/object-not-found') return;

      console.error(
        'Error eliminando imagen:',
        error
      );

      throw error;

    }

  }


  private validateFile(
    file: File
  ): void {

    if (!(file instanceof File)) {

      throw new Error(
        'El archivo seleccionado no es válido'
      );

    }


    if (
      !this.allowedTypes.includes(
        file.type
      )
    ) {

      throw new Error(
        'Formato de imagen no permitido. Usa JPG, PNG o WebP.'
      );

    }


    if (
      file.size > this.maxFileSize
    ) {

      throw new Error(
        'La imagen supera el tamaño máximo permitido de 2MB'
      );

    }

  }


  private extractStoragePath(
    url: string
  ): string {

    /*
     * Si ya recibimos una ruta interna de Storage,
     * no necesitamos transformarla.
     */
    if (!url.startsWith('http')) {

      return url;

    }


    try {

      const parsedUrl =
        new URL(url);


      const marker =
        '/o/';


      const markerIndex =
        parsedUrl.pathname.indexOf(
          marker
        );


      if (markerIndex === -1) {

        throw new Error(
          'URL de Storage inválida'
        );

      }


      const encodedPath =
        parsedUrl.pathname.substring(
          markerIndex + marker.length
        );


      if (!encodedPath) {

        throw new Error(
          'URL de Storage inválida'
        );

      }


      return decodeURIComponent(
        encodedPath
      );

    } catch {

      throw new Error(
        'URL de Storage inválida'
      );

    }

  }

}