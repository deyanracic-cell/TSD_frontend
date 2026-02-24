import { DefaultStartComponent } from './components/start/start.component';
import { DefaultScannerComponent } from './components/scanner/scanner.component';
import { DefaultSiteComponent } from './components/site/site.component';
import { DefaultListComponent } from './components/list/list.component';
import { BaseComponent } from './components/default/default.component';
import { DefaultScannerCheckComponent } from './components/scanner/scanner-check/scanner-check.component';

export const OldBaseDocumentRoutes = [
    {
        path: 'site',
        component: DefaultSiteComponent
    },
    {
        path: 'scanner-check',
        component: DefaultScannerCheckComponent
    },
    {
        path: 'scanner',
        component: DefaultScannerComponent
    },
    {
        path: 'start',
        component: DefaultStartComponent
    },
    {
        path: 'list',
        component: DefaultListComponent
    },
    {
        path: '',
        component: BaseComponent
    }
];
