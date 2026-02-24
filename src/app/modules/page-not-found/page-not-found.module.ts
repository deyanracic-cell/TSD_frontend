import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PageNotFoundComponent } from './components/page-not-found/page-not-found.component';
import { SharedModule } from '../shared/shared.module';
import { RouterModule } from '@angular/router';
import { PageNotFoundRoutes } from './page-not-found.routes';
import { RestServiceErrorComponent } from './components/rest-service-error/rest-service-error.component';

@NgModule({
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(PageNotFoundRoutes)
  ],
  providers: [
  ],
  declarations: [PageNotFoundComponent, RestServiceErrorComponent]
})
export class PageNotFoundModule { }
