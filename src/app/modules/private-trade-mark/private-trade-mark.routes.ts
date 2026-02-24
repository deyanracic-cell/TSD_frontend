import { TrademarkMainDataComponent } from './components/trademark-main-data/trademark-main-data.component';

export const PrivateTradeMarkRoutes = [
    // {
      // path: 'salereport',
      // children: [
        {
          path: '',
          component: TrademarkMainDataComponent,
          typecode: 'PRIVATEMARK',
          // canActivate: [CheckModuleAvailableGuardService]
        }
];
