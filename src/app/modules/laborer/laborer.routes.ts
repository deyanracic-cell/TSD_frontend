import { LaborerComponent } from './components/laborer.component';
import { LaborerStartComponent } from './components/start/start.component';
import { LaborerSiteComponent } from './components/site/site.component';
import { LaborerScannerComponent } from './components/scanner/scanner.component';
import { LaborerListComponent } from './components/list/list.component';

export const LaborerRoutes: Array<Object> = [
    {
        path: '',
        component: LaborerComponent
    },
    {
        path: 'start',
        component: LaborerStartComponent
    },
    {
        path: 'site',
        component: LaborerSiteComponent
    },
    {
        path: 'scanner',
        component: LaborerScannerComponent
    },
    {
        path: 'list',
        component: LaborerListComponent
    }
];
