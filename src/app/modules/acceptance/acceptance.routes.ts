import { AcceptanceComponent } from './components/acceptance.component';
import { AcceptanceScannerComponent } from './components/scanner/scanner.component';
import { AcceptanceListComponent } from './components/list/acceptance-list.component';

export const AcceptanceRoutes: any = [
    // {
    //     path: 'freepallet',
    //     children: [
            {
                path: '',
                component: AcceptanceComponent
            },
            {
                path: 'scanner',
                component: AcceptanceScannerComponent
            },
            {
                path: 'list',
                component: AcceptanceListComponent
            }
    //     ]
    // }
];
