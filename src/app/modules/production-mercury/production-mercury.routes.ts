import { ProductionMercuryComponent } from './components/production/production-mercury.component';
import { ScannerComponent } from './components/scanner/scanner.component';

export const routes = [
  {
    path: '',
    component: ProductionMercuryComponent,
  },
  {
    path: 'scanner',
    component: ScannerComponent,
  }
];
