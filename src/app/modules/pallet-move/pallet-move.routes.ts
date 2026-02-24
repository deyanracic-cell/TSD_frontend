import { PalletMoveComponent } from './components/pallet-move.component';
import { PalletMoveChoiceComponent } from './components/pallet-move-choice/pallet-move-choice.component';

export const PalletMoveRoutes = [
  // {
  // path: 'palletmove',
  // children: [
    {
      path: '',
      component: PalletMoveComponent
    },
    {
      path: 'choice',
      component: PalletMoveChoiceComponent
  //   }
  // ]
    }
];
