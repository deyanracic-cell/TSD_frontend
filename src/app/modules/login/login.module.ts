import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { LoginRoutes } from './login.routes';

import { SharedModule } from '../shared/shared.module';

import { LoginComponent } from './components/login/login.component';
import { ProxyComponent } from './components/proxy/proxy.component';

// import { LoginService } from './services/login.service';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(LoginRoutes),

    SharedModule
  ],
  declarations: [
    LoginComponent,
    ProxyComponent
  ],
  providers: [
    // LoginService
  ]
})
export class LoginModule {}
