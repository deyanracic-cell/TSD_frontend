import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductionComponent } from './components/production/production.component';
import { ScannerComponent } from './components/scanner/scanner.component';
import { RouterModule } from '@angular/router';
import { routes } from './production.routes';
import { ProductionService } from './services/production.service';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    SharedModule,
  ],
  declarations: [
    ProductionComponent,
    ScannerComponent],
  providers: [
    ProductionService
  ]
})
export class ProductionModule { }
