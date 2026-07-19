import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[appReveal]',
  standalone: true
})
export class Reveal {

  private element = inject(ElementRef);


  constructor() {

    const observer = new IntersectionObserver(
      ([entry]) => {

        if (entry.isIntersecting) {

          this.element.nativeElement.classList.add('active');

          observer.disconnect();

        }

      },
      {
        threshold: 0.15
      }
    );


    observer.observe(this.element.nativeElement);

  }

}