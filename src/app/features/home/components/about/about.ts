import { Component } from '@angular/core';
import { RevealDirective } from '../../../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [
    RevealDirective
  ],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {}