import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { MovingComponent } from "./moving.component";
import { MenuComponent } from "./components/menu/menu.component";
import { SaleHmHmProductionComponent } from "./components/sale-hm-hm-production/sale-hm-hm-production.component";
import { MainProductionComponent } from "./components/sale-hm-hm-production/components/main-production/main-production.component";
import { DocumentSelectionComponent } from "./components/sale-hm-hm-production/components/document-selection/document-selection.component";
import { ProductionListComponent } from "./components/sale-hm-hm-production/components/production-list/production-list.component";
import { CompleteProductionComponent } from "./components/sale-hm-hm-production/components/complete-production/complete-production.component";
import { PrintProductionComponent } from "./components/sale-hm-hm-production/components/print-production/print-production.component";
import { SaleHmHmWareComponent } from "./components/sale-hm-hm-ware/sale-hm-hm-ware.component";
import { WaresListComponent } from "./components/sale-hm-hm-ware/components/wares-list/wares-list.component";
import { CompleteWareComponent } from "./components/sale-hm-hm-ware/components/complete-ware/complete-ware.component";
import { PrintWareComponent } from "./components/sale-hm-hm-ware/components/print-ware/print-ware.component";
import { HmSelectionWareComponent } from "./components/sale-hm-hm-ware/components/hm-selection-ware/hm-selection-ware.component";
import { MercuryWaresComponent } from './components/common/mercury-wares/mercury-wares.component'

const routes: Routes = [
  {
    component: MovingComponent,
    path: '',
    children: [
      {
        component: MenuComponent,
        path: 'menu'
      },
      {
        component: SaleHmHmProductionComponent,
        path: 'hm-hm-production',
        children: [
          {
            component: MainProductionComponent,
            path: ''
          },
          {
            component: DocumentSelectionComponent,
            path: 'document-selection'
          },
          {
            component: ProductionListComponent,
            path: 'production-list'
          },
          {
            component: CompleteProductionComponent,
            path: 'complete'
          },
          {
            component: PrintProductionComponent,
            path: 'print'
          }
        ]
      },
      {
        component: SaleHmHmWareComponent,
        path: 'hm-hm-ware',
        children: [
          {
            component: HmSelectionWareComponent,
            path: ''
          },
          {
            component: WaresListComponent,
            path: 'wares-list'
          },
          {
            component: CompleteWareComponent,
            path: 'complete'
          },
          {
            component: PrintWareComponent,
            path: 'print'
          },
          {
            component: MercuryWaresComponent,
            path: 'mercury-wares'
          }
        ]
      },
      {
        path: '',
        redirectTo: 'menu',
        pathMatch: 'full'
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MovingRoutingModule { }
