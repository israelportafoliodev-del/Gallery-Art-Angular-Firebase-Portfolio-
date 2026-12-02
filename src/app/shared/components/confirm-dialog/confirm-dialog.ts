import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConfirmService } from '../../../core/services/confirm.service';


@Component({

  selector: 'app-confirm-dialog',

  standalone: true,

  imports: [
    CommonModule
  ],

  templateUrl: './confirm-dialog.html',

  styleUrl: './confirm-dialog.scss'

})
export class ConfirmDialogComponent {


  constructor(
    public readonly confirm: ConfirmService
  ){}


}