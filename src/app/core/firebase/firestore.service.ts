import { Injectable } from '@angular/core';

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  QueryConstraint,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc
} from 'firebase/firestore';

import { app } from './firebase.config';


@Injectable({
  providedIn: 'root'
})
export class FirestoreService {

  private readonly db =
    getFirestore(app);


  async getCollection<T>(
    collectionName: string,
    constraints: QueryConstraint[] = []
  ): Promise<(T & { id: string })[]> {

    try {

      const collectionRef =
        collection(
          this.db,
          collectionName
        );


      const snapshot =
        await getDocs(
          query(collectionRef, ...constraints)
        );


      return snapshot.docs.map(
        document => ({

          id: document.id,

          ...this.convertTimestamps(
            document.data()
          )

        })
      ) as (T & { id: string })[];

    } catch (error) {

      console.error(
        `Error obteniendo colección "${collectionName}"`,
        error
      );

      throw error;

    }

  }


  async getDocumentById<T>(
    collectionName: string,
    id: string
  ): Promise<(T & { id: string }) | null> {

    try {

      const documentRef =
        doc(
          this.db,
          collectionName,
          id
        );


      const snapshot =
        await getDoc(
          documentRef
        );


      if (!snapshot.exists()) {

        return null;

      }


      return {

        id: snapshot.id,

        ...this.convertTimestamps(
          snapshot.data()
        )

      } as T & { id: string };

    } catch (error) {

      console.error(
        `Error obteniendo documento "${id}"`,
        error
      );

      throw error;

    }

  }


  async addDocument<T extends object>(
    collectionName: string,
    data: T,
    id?: string
  ): Promise<string> {

    try {

      const collectionRef =
        collection(
          this.db,
          collectionName
        );


      const documentData = {

        ...data,

        createdAt:
          serverTimestamp(),

        updatedAt:
          serverTimestamp()

      };


      if (id) {
        await setDoc(doc(collectionRef, id), documentData);
        return id;
      }

      const result =
        await addDoc(
          collectionRef,
          documentData
        );


      return result.id;

    } catch (error) {

      console.error(
        `Error creando documento en "${collectionName}"`,
        error
      );

      throw error;

    }

  }


  async updateDocument<T extends object>(
    collectionName: string,
    id: string,
    data: Partial<T>
  ): Promise<void> {

    try {

      const documentRef =
        doc(
          this.db,
          collectionName,
          id
        );


      await updateDoc(

        documentRef,

        {

          ...data,

          updatedAt:
            serverTimestamp()

        }

      );

    } catch (error) {

      console.error(
        `Error actualizando documento "${id}"`,
        error
      );

      throw error;

    }

  }


  updateAndRead<T extends object>(
    collectionName: string,
    id: string,
    changes: (data: T) => Partial<T> | undefined
  ): Promise<T | null> {
    const reference = doc(this.db, collectionName, id);
    return runTransaction(this.db, async transaction => {
      const snapshot = await transaction.get(reference);
      if (!snapshot.exists()) return null;
      const data = snapshot.data() as T;
      const update = changes(data);
      if (update) {
        transaction.update(reference, { ...update, updatedAt: serverTimestamp() });
      }
      return data;
    });
  }

  async deleteDocument(
    collectionName: string,
    id: string
  ): Promise<void> {

    try {

      const documentRef =
        doc(
          this.db,
          collectionName,
          id
        );


      await deleteDoc(
        documentRef
      );

    } catch (error) {

      console.error(
        `Error eliminando documento "${id}"`,
        error
      );

      throw error;

    }

  }


  private convertTimestamps(
    data: Record<string, unknown>
  ): Record<string, unknown> {

    return Object.fromEntries(

      Object.entries(data).map(
        ([key, value]) => [

          key,

          value instanceof Timestamp
            ? value.toDate()
            : value

        ]
      )

    );

  }

}
