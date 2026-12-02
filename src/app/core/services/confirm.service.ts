import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}


interface ConfirmState {

  visible: boolean;

  title: string;

  message: string;

  confirmText: string;

  cancelText: string;

}


@Injectable({
  providedIn: 'root'
})
export class ConfirmService {


  private readonly defaultState: ConfirmState = {

    visible: false,

    title: '',

    message: '',

    confirmText: 'Aceptar',

    cancelText: 'Cancelar'

  };


  private readonly stateSignal = signal<ConfirmState>(
    this.defaultState
  );


  readonly state = this.stateSignal.asReadonly();



  private resolver?: (value: boolean) => void;



  confirm(
    options: ConfirmOptions
  ): Promise<boolean> {


    this.stateSignal.set({

      visible: true,

      title: options.title,

      message: options.message,

      confirmText: options.confirmText ?? 'Aceptar',

      cancelText: options.cancelText ?? 'Cancelar'

    });



    return new Promise<boolean>((resolve) => {

      this.resolver = resolve;

    });

  }



  accept(): void {

    this.close(true);

  }



  cancel(): void {

    this.close(false);

  }



  private close(
    result: boolean
  ): void {


    this.stateSignal.update(state => ({

      ...state,

      visible: false

    }));


    this.resolver?.(result);


    this.resolver = undefined;

  }


}