import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {StartMenuComponent} from "./components/start-menu/start-menu.component";
import {MarkdownSecondGradeComponent} from "./markdown-second-grade.component";
import {markdownRoutes} from "./markdown-second-grade.routing";
import {RouterModule} from "@angular/router";
import {SharedModule} from "../shared/shared.module";
import { ScanWareComponent } from './components/scan-ware/scan-ware.component';

@NgModule({
  declarations: [StartMenuComponent, MarkdownSecondGradeComponent, ScanWareComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(markdownRoutes),
    SharedModule,
  ]
})
export class MarkdownSecondGradeModule { }
