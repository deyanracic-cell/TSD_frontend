import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { StorageCapacityRoutes } from './storage-capacity.routes';
import { SharedModule } from '../shared/shared.module';
import { FamilyComponent } from './components/family/family';
import { FamilyDetailsComponent } from './components/family-details/family-details';
import { SegmentComponent } from './components/segment/segment';
import { FamilyService } from './services/family.service';
import { SegmentService } from './services/segment.service';
import { StorageCapacityService } from './services/storage-capacity.service';
import { Ng2SearchPipeModule } from 'ng2-search-filter';
import { CustomMaterialModule } from '../custom-material/custom-material.module';
import { ThridComponent } from './components/thrid/thrid';
import { MenuComponent } from './components/menu/menu';
import { AssortLevelComponent } from './components/assort-level/assort-level';
import { PercentFillingPipe } from './components/family/percent-filling.pipe';

@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(StorageCapacityRoutes),
        SharedModule,
        CustomMaterialModule,
        Ng2SearchPipeModule
    ],
    declarations: [
        SegmentComponent,
        FamilyDetailsComponent,
        FamilyComponent,
        MenuComponent,
        ThridComponent,
        AssortLevelComponent,
        PercentFillingPipe
    ],
    exports: [
        SegmentComponent
    ],
    providers: [
        SegmentService,
        FamilyService,
        StorageCapacityService
    ]
})
export class StorageCapacityModule { }

