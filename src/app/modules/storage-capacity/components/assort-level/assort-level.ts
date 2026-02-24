import { Component, OnInit, ViewChild } from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { LoginService } from '../../../shared/services/login.service';
import { SegmentService } from '../../services/segment.service';
import { StorageCapacityService } from '../../services/storage-capacity.service';
import { Router, ActivatedRoute } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

declare function require(string): string;

@Component({
    selector: 'app-assort-level',
    templateUrl: './assort-level.html',
 //   styleUrls: ['../capacity.css'],
    providers: [
        UserSegmentsService,
        SegmentService
        ]
})
export class AssortLevelComponent implements OnInit {
    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;
    _errorMsg: any;

    ngOnInit() {
        this.getAssortLevel();
    }

   constructor(
        private _router: Router,
        private route: ActivatedRoute,
        public _systemMesService: SystemMessageService,
        public _loginService: LoginService,
        public _segmentService: SegmentService,
        public _storageCapacityService: StorageCapacityService
    ) {
    }

    getAssortLevel(): void {
        // console.log('this._storageCapacityService.assortLevels');
        // console.log(this._storageCapacityService.assortLevels);
    }

    goBack() {
        window.history.back();
    }

}
