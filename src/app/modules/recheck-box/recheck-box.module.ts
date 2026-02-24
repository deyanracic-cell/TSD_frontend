import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RootComponent } from './components/root/root.component';
import { RescanWaresComponent } from './components/rescan-wares/rescan-wares.component';
import { BoxComponent } from './components/box/box.component';
import { SharedModule } from '../shared/shared.module';
import { RecheckBoxStore } from './services/recheck-box.store';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RecheckBoxRoutes } from './recheck-box.routes';

const entryComponents = [
  RescanWaresComponent,
  BoxComponent,
]

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(RecheckBoxRoutes),
  ],
  providers: [
    RecheckBoxStore,
  ],
  declarations: [
    RootComponent,
    ...entryComponents
  ],
  entryComponents
})
export class RecheckBoxModule { }
