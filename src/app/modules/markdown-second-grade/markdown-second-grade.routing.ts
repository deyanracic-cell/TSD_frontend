import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StartMenuComponent } from './components/start-menu/start-menu.component';
import {ScanWareComponent} from "./components/scan-ware/scan-ware.component";
import {MarkdownSecondGradeComponent} from "./markdown-second-grade.component";


export const markdownRoutes: Routes = [
  {
    component: MarkdownSecondGradeComponent,
    path: '',
    children: [
      {
        path: 'start-menu',
        component: StartMenuComponent,
      },
      {
        path: '',
        redirectTo: 'start-menu',
        pathMatch: 'full'
      },
      {
        path: 'scan-ware',
        component: ScanWareComponent
      }
    ]
  }]

@NgModule({
  imports: [RouterModule.forChild(markdownRoutes)],
  exports: [ RouterModule ]
})
export class MarkdownSecondGradeRoutingModule { }
