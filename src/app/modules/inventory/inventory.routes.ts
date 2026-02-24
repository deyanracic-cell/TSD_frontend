import { InventoryComponent } from './components/inventory.component';
import { InventoryStartComponent } from './components/start/start.component';
import { InventoryListComponent } from './components/list/list.component';
import { InventoryScannerComponent } from './components/scanner/scanner.component';
import { InventorySiteComponent} from './components/site/site.component';

export const InventoryRoutes = [
    // {
    //     path: '',
    //     children: [
            {
                path: '',
                component: InventoryComponent
            },
            {
                path: 'scanner',
                component: InventoryScannerComponent
            },
            {
                path: 'start',
                component: InventoryStartComponent
            },
            {
                path: 'list',
                component: InventoryListComponent
            },
            {
                path: 'site',
                component: InventorySiteComponent
            }
    //     ]
    // }
];
