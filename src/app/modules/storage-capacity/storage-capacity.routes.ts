import { SegmentComponent } from './components/segment/segment';
import { FamilyDetailsComponent } from './components/family-details/family-details';
import { FamilyComponent } from './components/family/family';
import { MenuComponent } from './components/menu/menu';
import { ThridComponent } from './components/thrid/thrid';
import { AssortLevelComponent } from './components/assort-level/assort-level';

export const StorageCapacityRoutes = [
    {
        path: '',
        component: SegmentComponent
    },
    {
        path: 'segment',
        component: SegmentComponent
    },
    {
        path: 'family-details',
        component: FamilyDetailsComponent
    } ,
        {
        path: 'family',
        component: FamilyComponent
    },
        {
        path: 'menu',
        component: MenuComponent
    }
    ,
        {
        path: 'thrid',
        component: ThridComponent
    }
    ,
        {
        path: 'assort-level',
        component: AssortLevelComponent
    }
];

