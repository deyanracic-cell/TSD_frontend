import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { LoginService } from '../../../shared/services/login.service';
import { SegmentService } from '../../services/segment.service';
import { StorageCapacityService } from '../../services/storage-capacity.service';
import { Router, ActivatedRoute } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

declare function require(string): string;

@Component({
    selector: 'app-family',
    templateUrl: './family.html',
    styleUrls: ['../../style.scss', './family.css'],
    providers: [
        UserSegmentsService,
        SegmentService
    ],
    encapsulation: ViewEncapsulation.None
})
export class FamilyComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    // _selected: string;
    // _errorMsg: any;
    _segmentInfo = [];
    _deffInfo = [];
    _profInfo = [];
    _allInfo = [];

    summary;
    public load: boolean = true;

    ngOnInit() {
        if ( !this._storageCapacityService.selectedCategory ) {
        // if ( !this._storageCapacityService.selectedSegment ) {
            this._router.navigate(['segment'], { relativeTo: this.route.parent });
        } else {
            this.getSegment();
        }
        this.summary = {
            plan: 0,
            active: 0,
            balance: 0,
            percent: 0,
            nBalance: 0
        }
    }

   constructor(
        private _router: Router,
        private route: ActivatedRoute,
        public _systemMesService: SystemMessageService,
        public _loginService: LoginService,
        public _segmentService: SegmentService,
        public _storageCapacityService: StorageCapacityService

    ) { }

    private handleError(err: string): void {
        this.rbs.finalScreen()
        this._systemMesService.systemErrorMessage = err
    }

    goBack() {
        this._router.navigate(['segment'], {relativeTo: this.route.parent})
    }

    // определим где профицид или  деффицид превышает 10 %
    determPrc(activ: number, plan: number): boolean {
       let danger: boolean;
       let res: number;
       res =  activ / plan * 100;
       danger = (res < 10 ? false : true);
       if ( !danger ) {
          res =  plan / activ * 100;
          danger = (res < 10 ? false : true);
       }
       return danger;
    }

    selectOnly(selected: string): void {
        if (selected === 'deff') {
            this._segmentInfo = this._deffInfo;
        };
        if (selected === 'prof') {
            this._segmentInfo = this._profInfo;
        };
        if (selected === 'all') {
            this._segmentInfo = this._allInfo;
        };
    }

   getSegment(): void {
        document.getElementById('sum').focus();
        this.rbs.setDownloadScreen();

        this.getShop()
   }

   private getShop(): void {
        this._loginService
            .getShopSettings()
            .subscribe(
                (res: any) => this.handleGetShopGoodAnswer(res),
                (err: any) => this.handleError(err)
            )
   }

   private handleGetShopGoodAnswer(ans: Object): void {
        if (!this._systemMesService.isError(ans)) {
            this._loginService.setShop(ans['shop']);
            // this.fillSegmentInfo()
          this.getFamilyDataByCategory()
        } else {
            this.handleError(ans['mes'])
        }
   }

   // private fillSegmentInfo(): void {
   //    this._segmentService
   //        .fillSegmentInfo(
   //            this._loginService.__shop.id,
   //            this._storageCapacityService.selectedSegment.waresId )
   //        .subscribe(
   //            (res: any) => this.handleFillSegmentInfoGoodAnswer(res),
   //            (err: any) => this.handleError(err)
   //        );
   // }

  private getFamilyDataByCategory() {
      this._segmentService.getFamilies(this._storageCapacityService.selectedCategory['waresId'],this._loginService.__shop.id)
        .subscribe(
          (res:any)=> {
            if (!res.error) {
              this.handleFillSegmentInfoGoodAnswer(res)
            } else {
              this.finish(res.mes)
            }
          }, (err: any) => this.finish(err))
  }

   private handleFillSegmentInfoGoodAnswer(ans: Object): void {
        this._allInfo = ans['data'].filter((x) => {
            const firstLetter = x['waresName'].split('')[0];
            if (firstLetter === '!' && (!x['plan'] && !x['active'] && !x['balance'])) {
                return false
            } else {
                return true
            }
        });

        this.detectDefficid(ans['data']);
        this.rbs.finalScreen();
   }

   detectDefficid(segmentInfo: any): void {
        const self: any = this;
        segmentInfo.forEach(function(item: any) {
            // изменим регистр наименования с "НАИМЕНОВАНИЕ" на "Наименование"
            item.normalWaresName  = item.waresName[0] + item.waresName.substr(1, item.waresName.length - 1).toLowerCase();
            if (item.active > item.plan) {
                item.deficid = true;
                self._deffInfo.push(item);
            } else if (item.active < item.plan) {
                item.deficid = false;
                self._profInfo.push(item);
            } else {
                item.deficid = null;
            }
            item.badBalance = self.determPrc(item.active, item.plan);
            self._allInfo.prc =  item.badBalance;
            self._allInfo.deficid = item.deficid;
            self.summary.plan += item.plan
            self.summary.active += item.active
            self.summary.balance += item.balance
            self.summary.nBalance += item.Nbalance || 0
        });

        self.summary.percent = ( (self.summary.balance - self.summary.nBalance) / self.summary.plan) * 100
        this.selectOnly('all');
        this.finish()
    }

   goToThridComponent(family: any): void {
        this._storageCapacityService.selectedFamily = family;
        this._router.navigate(['thrid'], { relativeTo: this.route.parent });
   }
   private finish(mes = '') {
      if (mes) {
        this._systemMesService.systemErrorMessage = mes
      }
      this.load = false;
      this.rbs.finalScreen();
      setTimeout(() => this._systemMesService.clearMessages(), 5000)
  }
}
