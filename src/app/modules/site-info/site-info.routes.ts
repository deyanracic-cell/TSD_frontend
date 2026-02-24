import { SiteInfoComponent } from './components/site-info.component';
import { SiteInRowComponent } from './components/site-in-row/site-in-row.component';

export const SiteInfoRoutes = [
  // {
  //   path: 'mp',
  //   children: [
      {
        path: '',
        component: SiteInfoComponent
      },
      {
        path: 'site-in-row',
        component: SiteInRowComponent
      }
  //   ]
  // }
];
