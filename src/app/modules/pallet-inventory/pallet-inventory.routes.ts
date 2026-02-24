import { PalletInventoryComponent } from './components/pallet-inventory.component';
import { PalletInventoryBeginComponent } from './components/pallet-inventory-begin/pallet-inventory-begin.component';
import { PalletInventoryScannerComponent } from './components/pallet-inventory-scanner/pallet-inventory-scanner.component';
import { PalletInventoryCheckComponent } from './components/pallet-inventory-check/pallet-inventory-check.component';

export const PalletInventoryRoutes: Array<any> = [
    // {
    //     path: 'palletinventory',
    //     children: [
            {
                path: '',
                component: PalletInventoryComponent
            },
            {
                path: 'begin',
                component: PalletInventoryBeginComponent
            },
            {
                path: 'scanner',
                component: PalletInventoryScannerComponent
            },
            {
                path: 'check',
                component: PalletInventoryCheckComponent
            }
    //     ]
    // }
]
