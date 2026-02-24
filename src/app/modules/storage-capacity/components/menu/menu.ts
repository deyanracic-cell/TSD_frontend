import { Component, OnInit, ViewChild } from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { LoginService } from '../../../shared/services/login.service';
import { FamilyService } from '../../services/family.service';
import { StorageCapacityService } from '../../services/storage-capacity.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-menu',
    templateUrl: './menu.html',
    styleUrls: ['../capacity.css'],
    providers: [FamilyService]
})
export class MenuComponent implements OnInit {
    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;
    _errorMsg: any;
    _familyInfo: any;
    private alive = true;
     _showHTML: boolean;
    _sortType: any;

    ngOnInit() {
        this._showHTML = false;
    }

   constructor(
        private _router: Router,
        private route: ActivatedRoute,
        public _systemMesService: SystemMessageService,
        public _loginService: LoginService,
        public _familyService: FamilyService,
        public _storageCapacityService: StorageCapacityService
    ) {}

   goBack() {
        window.history.back();
   }

   goToThrids(): void {
      //  this._storageCapacityService.selectedThrid = thrid;
        this._router.navigate(['thrid'], { relativeTo: this.route.parent });
   }

   goToAssotrLevel(): void {
        this._router.navigate(['assort-level'], { relativeTo: this.route.parent });
   }
   // this._storageCapacityService.selectedFamily.waresId

}
