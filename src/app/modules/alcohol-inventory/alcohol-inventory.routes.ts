import { AlcoholInventoryComponent } from './components/alcohol-inventory.component';
import { AlcoholInventoryListComponent } from './components/list/list.component';
import { AlcoholInventoryScannerComponent } from './components/scanner/scanner.component';
import { AlcoholInventoryStartComponent } from './components/start/start.component';

export const AlcoholInventoryRoutes = [
    // {
    //     path: 'alcoinventory',
    //     children: [
            {
                path: 'scanner',
                component: AlcoholInventoryScannerComponent
            },
            {
                path: '',
                component: AlcoholInventoryComponent
            },
            {
                path: 'list',
                component: AlcoholInventoryListComponent
            },
            {
                path: 'start',
                component: AlcoholInventoryStartComponent
            }
    //     ]
    // }
];
