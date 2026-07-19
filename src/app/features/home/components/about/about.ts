import { Component } from '@angular/core';
import { Reveal } from '../../../../shared/directives/reveal';

@Component({
  selector: 'app-about',
  imports: [
    Reveal
  ],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {}