import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { SiteInfoRoutes } from './site-info.routes';

import { SharedModule } from '../shared/shared.module';

import { SiteInfoComponent } from './components/site-info.component';
import { SiteInRowComponent } from './components/site-in-row/site-in-row.component';

import { TrashbinModalComponent } from './components/modal/trashbin/trashbin.modal.component';
import { EditMpModalComponent } from './components/modal/edit-mp/edit-mp.modal.component';
import { AreYouSureModalComponent } from './components/modal/are-you-sure/are-you-sure.modal.component';
import { PalletTwiceComponent } from './components/modal/pallet-twice/pallet-twice.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild(SiteInfoRoutes),

    SharedModule
  ],
  declarations: [
    SiteInfoComponent,
    SiteInRowComponent,

    TrashbinModalComponent,
    EditMpModalComponent,
    AreYouSureModalComponent,
    PalletTwiceComponent
  ]
})
export class SiteInfoModule { }
