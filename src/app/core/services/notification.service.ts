import { Injectable, signal } from '@angular/core';


type NotificationType = 'success' | 'error';


interface NotificationState {

  visible: boolean;

  message: string;

  type: NotificationType;

}


@Injectable({
  providedIn: 'root'
})
export class NotificationService {


  private readonly stateSignal = signal<NotificationState>({

    visible: false,

    message: '',

    type: 'success'

  });


  readonly state = this.stateSignal.asReadonly();



  private timeout?: ReturnType<typeof setTimeout>;



  success(
    message: string
  ): void {

    this.show(
      message,
      'success'
    );

  }



  error(
    message: string
  ): void {

    this.show(
      message,
      'error'
    );

  }




  private show(
    message: string,
    type: NotificationType
  ): void {


    this.stateSignal.set({

      visible: true,

      message,

      type

    });



    if(this.timeout){

      clearTimeout(this.timeout);

    }



    this.timeout = setTimeout(() => {

      this.hide();

    }, 3000);


  }





  private hide(): void {

    this.stateSignal.update(state => ({

      ...state,

      visible: false

    }));

  }


}