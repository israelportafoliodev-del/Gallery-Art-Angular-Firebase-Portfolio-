import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    RouterLink,
    RouterOutlet,
    RouterLinkActive,
  ],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss'
})
export class AdminLayout {

  constructor(

    private authService: AuthService,

    private router: Router

  ){}

async logout(): Promise<void>{

    try {

      await this.authService.logout();

      await this.router.navigate(['/login']);

    }

    catch(error){

      console.error(
        'Error cerrando sesión:',
        error
      );

    }

  }
}