import { PriceControlComponent } from './components/price-control.component';
import { PriceControlStartComponent } from './components/start/start.component';
import { PriceControlScannerComponent } from './components/scanner/scanner.component';
import { PriceControlSiteComponent } from './components/site/site.component';
import { PriceControlPriceListComponent } from './components/price-list/price-list.component';
import { PriceControlListComponent } from './components/list/list.component';
import { PriceControlPrinterSelectorComponent } from "./components/printer-selector/printer-selector.component";

export const PriceControlRoutes = [
    // {
    //     path: 'disprices',
    //     children: [
            {
                path: '',
                component: PriceControlComponent
            },
            {
                path: 'start',
                component: PriceControlStartComponent
            },
            {
                path: 'scanner',
                component: PriceControlScannerComponent
            },
            {
                path: 'site',
                component: PriceControlSiteComponent
            },
            {
                path: 'price-list',
                component: PriceControlPriceListComponent
            },
            {
                path: 'list',
                component: PriceControlListComponent
            },
            {
                path: 'printer-selector',
                component: PriceControlPrinterSelectorComponent
            },
    //     ]
    // }
];
