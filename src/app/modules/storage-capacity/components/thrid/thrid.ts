import { Component, OnInit, ViewChild } from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { LoginService } from '../../../shared/services/login.service';
import { FamilyService } from '../../services/family.service';
import { StorageCapacityService } from '../../services/storage-capacity.service';
import { Router, ActivatedRoute } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';


@Component({
    selector: 'app-thrid',
    templateUrl: './thrid.html',
    styleUrls: ['../../style.scss', './third.css'],
    providers: [
        UserSegmentsService,
        FamilyService]
})

export class ThridComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    _showHTML: boolean;
    _errorMsg: any;
    _capacity: any;

    _1Third= new Array();
    _2Third= new Array();
    _3Third= new Array();
    _0Third= new Array();

    _1ThirdCount = 0;
    _2ThirdCount = 0;
    _3ThirdCount = 0;
    _0ThirdCount = 0;

    public _thridInfo: any;
    _level: any;
    public load: boolean = true;
    public activeLeft: number;
    public notActiveLeft: number;
    public notActiveCounter: Object;
    // public activeNoBalance: Object = {
    //   'totalCount': 0,
    //   'wares': [],
    //   'opened': false
    // };

    public seasonAssortiment: number = 0;

   constructor(
        private _router: Router,
        private route: ActivatedRoute,
        public _systemMesService: SystemMessageService,
        public _userSegmentsService: UserSegmentsService,
        public _storageCapacityService: StorageCapacityService,
        public _loginService: LoginService,
        public _familyService: FamilyService,

    ) {}

    ngOnInit() {
     this._storageCapacityService.seasonAssortimentByThirds = {};
     this._storageCapacityService.activeNoBalance = {
       'totalCount': 0,
       'wares': [],
       'opened': false
     };
     this.activeLeft = 0;
     this.notActiveLeft = 0;
     this.notActiveCounter = {
      '1': 0,
      '2': 0,
      '3': 0,
      '0': 0
     };
        if ( !this._storageCapacityService.selectedFamily) {
            this._router.navigate(['segment'], { relativeTo: this.route.parent });
        } else {
          this.getShop()
        }
          // this.load = true;
          //     this.rbs.setDownloadScreen();
          //     this._userSegmentsService.dataRecieved
          //     .subscribe(
          //     (res: any) => {
          //         if (res === true) {
          //         }
          //         this.getShop();
          //     });
          // }

    }

   public goBack(): void {
        this._router.navigate(['family'], {relativeTo: this.route.parent})
    }

    getShop(): void {
        this._loginService
            .getShopSettings()
            .subscribe(
                (res: any) => this.handleGetShopGoodAnswer(res),
                (err: any) => this.handleError(err)
            )
    }

    private handleGetShopGoodAnswer(ans: Object): void {
        if (!this._systemMesService.isError(ans)) {
            this._loginService.setShop(ans['shop'])
            this.getFamilyInfo()
        } else {
            this.handleError(ans['mes'])
        }
    }

    private handleError(err: string): void {
        this.rbs.finalScreen()
        this._systemMesService.systemErrorMessage = err
    }

    getFamilyInfo(): void {
        this._familyService
            .fillFamilyInfo(
                this._loginService.__shop.id,
                this._storageCapacityService.selectedFamily.waresId )
            .subscribe(
                (res: any) => this.handleGetFamilyInfoGoodAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetFamilyInfoGoodAnswer(ans: Object): void {
        this._storageCapacityService._thirdInf = ans['price_thirds_data'][0];
        // ans['item_data'].forEach(x=>{
        //   if (x.active && x.balance == 0) {
        //       this.activeNoBalance['totalCount']++;
        //       this.activeNoBalance['wares'].push(x);
        //     }
        // });
        this._storageCapacityService.famyliDetail = ans['item_data'];

        this._storageCapacityService.assortLevels = ans['assortment_levels']
            .sort(
                function (x, y) {
                    return x.level > y.level;
                }
            );

        this._level = ans['family_plan_data'][0].level;
        // this._storageCapacityService.famyliDetail.forEach(x => {
        //     if (x.active && x.balance > 0) {
        //         this.activeLeft++
        //     } else if (!x.active && x.balance > 0) {
        //         this.notActiveLeft++
        //     }
        //     if (x.active && x.balance == 0) {
        //       this.activeNoBalance['totalCount']++;
        //       this.activeNoBalance['wares'].push(x);
        //     }
        //     if (x.activeSeason) {
        //       this.seasonAssortiment++
        //     }
        // });
        this.sortItemsByThrids(this._storageCapacityService.famyliDetail);
    }

   sortItemsByThrids(items: any) {
     const self: any = this;
     console.log(items);
     items.forEach(function(item: any) {
           if (item.third === 1) {
             self._1Third.push(item);
             self._1ThirdCount = self._1ThirdCount + 1;
          } else if (item.third === 2) {
             self._2Third.push(item);
             self._2ThirdCount = self._2ThirdCount + 1;
          } else  if (item.third === 3) {
             self._3Third.push(item);
             self._3ThirdCount = self._3ThirdCount + 1;
          } else if (item.third === 0)  {
             self._0Third.push(item);
             self._0ThirdCount = self._0ThirdCount + 1;
          }
          if (!item.active) {
            self.notActiveCounter[item.third.toString()]++
          }
          if (item.active && item.balance > 0) {
                self.activeLeft++
            } else if (!item.active && item.balance > 0) {
                self.notActiveLeft++
            }
          // if (item.active && item.balance == 0) {
          //   self.activeNoBalance['totalCount']++;
          //   self.activeNoBalance['wares'].push(item);
          // }
          if (item.activeSeason) {
            self.seasonAssortiment++;
            if (self._storageCapacityService.seasonAssortimentByThirds[item.third]) {
              let ind = self._storageCapacityService.seasonAssortimentByThirds[item.third].map(x=>x['waresId']).indexOf(item['waresId']);
              if (ind < 0) {
                self._storageCapacityService.seasonAssortimentByThirds[item.third].push(item)
              }
            } else {
              self._storageCapacityService.seasonAssortimentByThirds[item.third] = [item]
            }
          }
     });
     console.log(this._storageCapacityService.seasonAssortimentByThirds);
     this.finish()
        // this.load = false;
    }

    private finish(mes='') {
     this.load = false;
     this.rbs.finalScreen();
     if (mes) {
       this._systemMesService.systemErrorMessage = mes
     }
    }

   goToFamilyDetailComponent(third: number): void {
        if (third === 1) {
            this._storageCapacityService.selectedThird = this._1Third;
        } else if (third === 2) {
            this._storageCapacityService.selectedThird = this._2Third;
        } else if (third === 3) {
            this._storageCapacityService.selectedThird = this._3Third;
        } else {
            this._storageCapacityService.selectedThird = this._0Third;
        }

        this._storageCapacityService.selectedThirdNum = third;
        this._router.navigate(['family-details'], { relativeTo: this.route.parent});
    }

    public openActiveNoBalance() {
     this._storageCapacityService.activeNoBalance['opened'] = !this._storageCapacityService.activeNoBalance['opened']
     // this.activeNoBalance['opened'] = !this.activeNoBalance['opened']
    }
}

