import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MerchandiserControlLoginComponent } from './components/merchandiser-control-login/merchandiser-control-login.component';
import { MerchandiserControlLogoutComponent } from './components/merchandiser-control-logout/merchandiser-control-logout.component';
import { MerchandiserControlGuard } from './guards/merchandiser-control.guard';
import { MerchandiserControlLogoutGuard } from './guards/merchandiser-control-logout.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: MerchandiserControlLoginComponent,
    canActivate: [MerchandiserControlGuard],
  },
  {
    path: 'logout',
    component: MerchandiserControlLogoutComponent,
    canActivate: [MerchandiserControlLogoutGuard],
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchandiserControlRoutingModule { }
