import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { OldBaseDocumentRoutes } from './old-base-document.routes';

import { SharedModule } from '../shared/shared.module';

import { BaseComponent } from './components/default/default.component';
import { DefaultStartComponent } from './components/start/start.component';
import { DefaultSiteComponent } from './components/site/site.component';
import { DefaultScannerComponent } from './components/scanner/scanner.component';
import { DefaultScannerCheckComponent } from './components/scanner/scanner-check/scanner-check.component';
import { DefaultListComponent } from './components/list/list.component';
import { DatepickerComponent } from './components/datepicker/datepicker.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        RouterModule.forChild(OldBaseDocumentRoutes),
        SharedModule
    ],
    declarations: [
        BaseComponent,
        DefaultStartComponent,
        DefaultSiteComponent,
        DefaultScannerComponent,
        DefaultScannerCheckComponent,
        DefaultListComponent,
        DatepickerComponent
    ],
    entryComponents: [
        DatepickerComponent
    ]
})
export class OldBaseDocumentModule {
}
