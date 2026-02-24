import { GateManComponent } from './components/gate-man.component';
import { GateManViewComponent } from './components/gate-man-view/gate-man-view.component';

export const GateManRoutes: Array<Object> = [
    // {
    //     path: 'gateman',
    //     children: [
            {
                path: '',
                component: GateManComponent
            },
            {
                path: 'view',
                component: GateManViewComponent
            }
    //     ]
    // }
];
