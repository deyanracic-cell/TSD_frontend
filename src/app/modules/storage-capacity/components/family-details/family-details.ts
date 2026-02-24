import { Component, OnInit, ViewChild } from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { LoginService } from '../../../shared/services/login.service';
import { FamilyService } from '../../services/family.service';
import { StorageCapacityService } from '../../services/storage-capacity.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { Router, ActivatedRoute } from '@angular/router';


@Component({
    selector: 'app-family',
    templateUrl: './family-details.html',
    styleUrls: ['../../style.scss', './family-details.css'],
    providers: [FamilyService]
})
export class FamilyDetailsComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    _errorMsg: any;
    _familyInfo: any;
    private alive = true;
     _showHTML: boolean;
    _sortType: any;
    public load: boolean;

    ngOnInit() {
        if (!this._storageCapacityService.selectedThird) {
             this._router.navigate(['segment'], { relativeTo: this.route.parent });
        }

        this.load = true;
        this._showHTML = false;
        this.getFamily();
    }

   constructor(
        private _router: Router,
        private route: ActivatedRoute,
        public _systemMesService: SystemMessageService,
        public _loginService: LoginService,
        public _familyService: FamilyService,
        public _storageCapacityService: StorageCapacityService
    ) {}

   sortToShow(sortType: string): void {
        this._sortType = sortType;
    }

     goBack() {
        this._router.navigate(['thrid'], {relativeTo: this.route.parent})
     }

   getFamily(): void {
       this.load = false;
       // if (this._storageCapacityService.seasonAssortimentByThirds[this._storageCapacityService.selectedThirdNum]) {
       //   this._storageCapacityService.seasonAssortimentByThirds[this._storageCapacityService.selectedThirdNum]
       //     .forEach()
       // }
//        document.getElementById('selected').focus();
    //     this.rbs.setDownloadScreen();
    //     let shop: any;

    //     this._loginService
    //             .getShopName()
    //             .subscribe(
    //             (res: any) => {shop = res;
    //             },
    //             (err: any) => this._systemMesService.systemErrorMessage = err
    //             );


    //     this._familyService
    //     .fillFamilyInfo(
    //         '01',  // shop  пока для теста будет 01
    //         this._storageCapacityService.selectedFamily.waresId )
    //     .subscribe(
    //         (res: any) => {
    //             this._familyInfo = res.data,

    //             this.sortToShow('notActive');
    //             this.rbs.finalScreen();
    //             this.load = false;
    //         },
    //         (err: any) => {
    //             this._errorMsg = err;
    //         }
    //     );
    //    ;
    }
}
