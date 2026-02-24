import { MenuComponent } from './components/menu.component';
import { AlternativeMenuComponent } from './components/alternative-menu/alternative-menu.component';

export const MenuRoutes = [
    {
        path: '',
        component: MenuComponent
    },
    {
        path: 'alternative',
        component: AlternativeMenuComponent
    }
];
