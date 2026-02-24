import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { MenuRoutes } from './menu.routes';

import { SharedModule } from '../shared/shared.module';

import { MenuComponent } from './components/menu.component';
import { AlternativeMenuComponent } from './components/alternative-menu/alternative-menu.component';
import { MaterialIconPipe } from './pipes/material-icon.pipe';
import { MenuPipe } from './pipes/menu.pipe';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(MenuRoutes),

    SharedModule
  ],
  declarations: [
    MenuComponent,
    AlternativeMenuComponent,
    MaterialIconPipe,
    MenuPipe
  ]
})
export class MenuModule { }
