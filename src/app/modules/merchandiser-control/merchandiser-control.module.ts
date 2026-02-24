import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MerchandiserControlRoutingModule } from './merchandiser-control-routing.module';
import { MerchandiserControlLoginComponent } from './components/merchandiser-control-login/merchandiser-control-login.component';
import { MerchandiserControlLogoutComponent } from './components/merchandiser-control-logout/merchandiser-control-logout.component';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    MerchandiserControlRoutingModule,
    SharedModule,
  ],
  declarations: [MerchandiserControlLoginComponent, MerchandiserControlLogoutComponent]
})
export class MerchandiserControlModule { }
