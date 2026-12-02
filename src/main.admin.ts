import { Component, provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet, Routes } from '@angular/router';
import { NotificationComponent } from './app/shared/components/notification/notification';
import { ConfirmDialogComponent } from './app/shared/components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NotificationComponent, ConfirmDialogComponent],
  template: '<router-outlet /><app-notification /><app-confirm-dialog />'
})
class AdminApp {}

const routes: Routes = [
  { path: 'login', loadComponent: () => import('./app/features/auth/pages/login/login').then(module => module.Login) },
  { path: 'admin', loadChildren: () => import('./app/features/admin/admin.routes').then(module => module.adminRoutes) },
  { path: '**', redirectTo: 'admin' }
];

bootstrapApplication(AdminApp, {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)]
}).catch(error => console.error(error));
