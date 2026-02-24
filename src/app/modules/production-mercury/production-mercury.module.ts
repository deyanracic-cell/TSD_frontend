import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductionMercuryComponent } from './components/production/production-mercury.component';
import { ScannerComponent } from './components/scanner/scanner.component';
import { RouterModule } from '@angular/router';
import { routes } from './production-mercury.routes';
import { ProductionMercuryService } from './services/production-mercury.service';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    FormsModule,
    SharedModule,
  ],
  declarations: [
    ProductionMercuryComponent,
    ScannerComponent],
  providers: [
    ProductionMercuryService
  ]
})
export class ProductionMercuryModule { }
