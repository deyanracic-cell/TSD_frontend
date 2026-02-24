import { PickingGoodsComponent } from './components/picking-goods.component';
import { PickingGoodsQRComponent } from './components/qr/qr.component';
import { PickingGoodsMapComponent } from './components/map/map.component';
import { PickingGoodsPickingComponent } from './components/picking/picking.component';
import { PickingGoodsPalletComponent } from './components/pallet/pallet.component';
import { PickingGoodsCreateRouteComponent } from './components/create-route/create-route.component';
import { PickingGoodsPickingListComponent } from './components/picking-list/picking-list.component';
import { PickingGoodsCompleteTaskComponent } from './components/complete-task/complete-task.component';

export const PickingGoodsRoutes = [
  // {
  //   path: 'picking',
  //   children: [
      {
        path: '',
        component: PickingGoodsComponent
      },
      {
        path: 'qr',
        component: PickingGoodsQRComponent
      },
      {
        path: 'map',
        component: PickingGoodsMapComponent
      },
      {
        path: 'picking',
        component: PickingGoodsPickingComponent
      },
      {
        path: 'pallet',
        component: PickingGoodsPalletComponent
      },
      {
        path: 'create-route',
        component: PickingGoodsCreateRouteComponent
      },
      {
        path: 'picking-list',
        component: PickingGoodsPickingListComponent
      },
      {
        path: 'complete-task',
        component: PickingGoodsCompleteTaskComponent
      }
  //   ]
  // }
];
