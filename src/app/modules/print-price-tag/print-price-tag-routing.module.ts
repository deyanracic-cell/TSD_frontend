import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PrintPriceTagMenuComponent } from './components/print-price-tag-menu/print-price-tag-menu.component';
import {
  PrintPriceTagRevaluationListComponent
} from './components/print-price-tag-revaluation-list/print-price-tag-revaluation-list.component';
import { PrintPriceTagTaskComponent } from './components/print-price-tag-task/print-price-tag-task.component';
import { PrintPriceTagPrintingComponent } from './components/print-price-tag-printing/print-price-tag-printing.component';
import { PrintPriceTagRevaluationWaresComponent } from './components/print-price-tag-revaluation-wares/print-price-tag-revaluation-wares.component';
import { PrintPriceTagComponent } from "./print-price-tag.component";

const routes: Routes = [
  {
    component: PrintPriceTagComponent,
    path: '',
    children: [
      {
        path: '',
        redirectTo: 'menu'
      }, {
        path: 'menu',
        component: PrintPriceTagMenuComponent
      }, {
        path: 'revaluation-list/:type',
        component: PrintPriceTagRevaluationListComponent
      },
      {
        path: 'wares',
        component: PrintPriceTagRevaluationWaresComponent
      }, {
        path: 'task',
        component: PrintPriceTagTaskComponent
      }, {
        path: 'printing',
        component: PrintPriceTagPrintingComponent
      },

    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PrintPriceTagRoutingModule {
}
