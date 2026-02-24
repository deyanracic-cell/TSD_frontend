import { Component, OnInit, ViewChild } from '@angular/core';
import { StorageCapacityService } from '../../services/storage-capacity.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { UserSegmentsService } from '../../../shared/services/user-segments.service';
import { LoginService } from '../../../shared/services/login.service';
import { Router, ActivatedRoute } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import {GetCuaServerTimeService} from "../../../shared/services/get-cua-server-time.service";
import {SegmentService} from "../../services/segment.service";

@Component({
    selector: 'app-segment',
    templateUrl: './segment.html',
    styleUrls: ['../../style.scss', './segment.scss'],
    providers: [
        UserSegmentsService
    ]
})
export class SegmentComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    // _errorMsg: any;
    _capacity: any;
    private alive = true;
    private _counter: number;
    public load: boolean;

    private segments_list: Array<Object>;

    summary: Object;


    ngOnInit() {
      this.summary = {
        active: 0,
        plan: 0,
        balance: 0,
        nBalance: 0
      };
      this.segments_list = [];
      this._storageCapacityService.getCurTime();
      this._userSegmentsService
          .dataRecieved
          .subscribe(
          (res: any) => {
              if (res === true) {
                this.getCapaity();
              }
      });
    }

   constructor(
        private _router: Router,
        private route: ActivatedRoute,
        public _systemMesService: SystemMessageService,
        public _userSegmentsService: UserSegmentsService,
        public _storageCapacityService: StorageCapacityService,
        public _loginService: LoginService,
        private _requestBlockScreenService: RequestBlockScreenService,
        private _getServerTime: GetCuaServerTimeService,
        private _segmentService: SegmentService

    ) {}

    private handleError(err: string): void {
      this.rbs.finalScreen()
      this._systemMesService.systemErrorMessage = err
    }
    getCapaity(): void {
          this.load = true;
          this.rbs.setDownloadScreen();
          this._counter = 0;
          this._requestBlockScreenService.counter = 0;
          this._capacity = [];
          if (this._userSegmentsService.dataIsRecieved === true) {
              let segment: any;
              // let shop: any;

              // const segments_list: Array<Object> = [];
              segment = this._userSegmentsService.segments;
              if (segment.length === 0) {
                this._systemMesService.systemErrorMessage = 'У пользователя нет сегментов';
                this.rbs.finalScreen();
              } else {
                for (const item of segment) {
                  this.segments_list.push(item.wareCode)
                }
                // segment.forEach(function (item: any) {
                //   this.segments_list.push(item.wareCode);
                // });
              this._requestBlockScreenService.maxCounter = this.segments_list.length;

              if (this._loginService.__shop !== undefined) {
                this.getNewCapacityData(this.segments_list, this._loginService.__shop.id);
              } else {
                this.getShop()
              }

              }
          }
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
      if (ans['error'] === false) {
        this._loginService.setShop(ans['shop']);
        this.getNewCapacityData(this.segments_list, this._loginService.__shop.id);
      } else {
        this.handleError(ans['mes'])
      }
    }

    private getNewCapacityData(segments, shop) {
      this._storageCapacityService
          .fillStorageCapacity(shop, segments)
          .subscribe(
              (res: any) => {
                this._capacity = res.data.sort(this.sortFunction('waresName'));
                this.countCapacityData();
              },(err: any) => this.handleError(err)
          )
    }
    private countCapacityData() {
      this._capacity.forEach(x=>{
        this.summary['active'] += x.active;
        this.summary['plan'] += x.plan;
        this.summary['balance'] += x.balance;
        this.summary['nBalance'] += x.Nbalance || 0
      });
      this.load = false;
      this.rbs.finalScreen()
    }

   // public chooseSegment(segment: any): void {
   //      this._storageCapacityService.selectedSegment = segment;
   //      this._router.navigate(['family'], { relativeTo: this.route.parent });
   // }

  public openSegmentDetails(segment) {
      let selected_index = this._capacity.map(x=>x['waresId']).indexOf(segment['waresId']);
      this._capacity[selected_index]['opened'] =! this._capacity[selected_index]['opened'];
      if (this._capacity[selected_index]['opened']) {
        this._segmentService.getCategories(segment['waresId'], this._loginService.__shop.id)
          .subscribe(
          (res: any) => {
            if (!res.error) {
              this._capacity[selected_index]['wares'] = res['data'].sort(this.sortFunction('waresName')).filter(x=>x['waresName'][0]!=='!')
            } else {
              this.finish(res.mes)
            }
          }, (err: any) => this.finish(err)
        )
      }
  }
  public renewData() {
    this._storageCapacityService.getCurTime();
    this.getCapaity();
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
    setTimeout(() => this._systemMesService.clearMessages(), 5000)
  }
  private sortFunction(sortValue) {
      return function(a,b) {
        let res = (a[sortValue] < b[sortValue]) ? -1 : (a[sortValue] > b[sortValue]) ? 1 : 0;
        return res
      }
  }

  public chooseCategory(category) {
      this._storageCapacityService.selectedCategory = category;
      this._router.navigate(['family'], { relativeTo: this.route.parent });
  }

}
