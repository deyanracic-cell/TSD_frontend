import { IshopOrdersCollectingComponent } from './components/ishop-orders-collecting/ishop-orders-collecting.component';
import { CollectionRoutingComponent } from './components/collection-routing/collection-routing.component';
import { CollectionRackComponent } from './components/collection-rack/collection-rack.component';
import { CollectionMapComponent } from './components/collection-map/collection-map.component';

export const Routes = [
  {
    path: '',
    component: IshopOrdersCollectingComponent,
  },
  {
    path: 'collection-routing',
    component: CollectionRoutingComponent,
  },
  {
    path: 'collection-rack',
    component: CollectionRackComponent
  },
  {
    path: 'collection-map',
    component: CollectionMapComponent
  },
];
