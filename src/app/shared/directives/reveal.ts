import {
  Directive,
  ElementRef,
  DestroyRef,
  inject
} from '@angular/core';


@Directive({

  selector: '[appReveal]',

  standalone: true

})
export class RevealDirective {


  private readonly element = inject(
    ElementRef<HTMLElement>
  );


  private readonly destroyRef = inject(
    DestroyRef
  );



  constructor() {


    if (!('IntersectionObserver' in window)) {

      this.element.nativeElement
        .classList
        .add('active');

      return;

    }



    const observer = new IntersectionObserver(

      ([entry]) => {


        if (entry.isIntersecting) {


          this.element.nativeElement
            .classList
            .add('active');


          observer.disconnect();

        }


      },

      {
        threshold: 0.15
      }

    );



    observer.observe(
      this.element.nativeElement
    );



    this.destroyRef.onDestroy(() => {

      observer.disconnect();

    });


  }


}