import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { AdminLayout } from './layout/admin-layout/admin-layout';
import { Dashboard } from './pages/dashboard/dashboard';
import { Works } from './pages/works/works';
import { NewWork } from './pages/works/new-work/new-work';
import { EditWork } from './pages/works/edit-work/edit-work';

export const adminRoutes: Routes = [{
  path: '',
  component: AdminLayout,
  canActivate: [authGuard],
  canActivateChild: [authGuard],
  children: [
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    { path: 'dashboard', component: Dashboard },
    { path: 'works', component: Works },
    { path: 'works/new', component: NewWork },
    { path: 'works/edit/:id', component: EditWork }
  ]
}];
