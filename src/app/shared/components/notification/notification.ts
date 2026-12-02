import { Component } from '@angular/core';

import { NotificationService } from '../../../core/services/notification.service';


@Component({

  selector: 'app-notification',

  standalone: true,

  imports: [],

  templateUrl: './notification.html',

  styleUrl: './notification.scss'

})
export class NotificationComponent {


  constructor(
    public readonly notification: NotificationService
  ){}


}