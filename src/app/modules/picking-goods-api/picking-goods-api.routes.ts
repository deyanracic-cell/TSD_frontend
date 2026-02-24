import { PickingGoodsApiComponent } from './components/picking-goods-api/picking-goods-api.component';
import { PalletComponent } from './components/pallet/pallet.component';
import { WaresComponent } from './components/wares/wares.component';
import { CompleteTaskComponent } from './components/complete-task/complete-task.component';

export const PickingGoodsApiRoutes = [
  {
    path: '',
    component: PickingGoodsApiComponent,
  },
  {
    path: 'pallet',
    component: PalletComponent,
  },
  {
    path: 'wares',
    component: WaresComponent
  },
  {
    path: 'complete-task',
    component: CompleteTaskComponent,
  },
];
