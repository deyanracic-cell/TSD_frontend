import { ProductionComponent } from './components/production/production.component';
import { ScannerComponent } from './components/scanner/scanner.component';

export const routes: Array<Object> = [
  {
    path: '',
    component: ProductionComponent,
  },
  {
    path: 'scanner',
    component: ScannerComponent,
  }
];
