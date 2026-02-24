import {Component, HostListener, OnInit, ViewChild, OnDestroy} from '@angular/core';
import { ShopReportDataService } from '../../services/shop-report-data.service';
import { ActivatedRoute, Router } from '@angular/router';
import { GetSegmentsListService } from '../../services/get-segments-list.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { SetSqliteSegmentsListService } from '../../services/set-sqlite-segments-list.service';
import {GetSqliteSegmentsListService} from '../../services/get-sqlite-segments-list.service';



@Component({
  selector: 'app-segment-selector',
  templateUrl: './segment-selector.component.html',
  styleUrls: ['./segment-selector.component.css']
})
export class SegmentSelectorComponent implements OnInit, OnDestroy {
  @ViewChild (RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  public load: boolean;
  private navPoint: string;
  public customVal: any = {
    'segmentName': ''
  };
  private alive: boolean = true;


  constructor(public _shopReportDataService: ShopReportDataService,
              private route: ActivatedRoute,
              private router: Router,
              private _getSegmentsList: GetSegmentsListService,
              public systemMessageService: SystemMessageService,
              private _setSegmSqlite: SetSqliteSegmentsListService,
              private _getSegmSqlite: GetSqliteSegmentsListService
  ) { }

  ngOnInit() {
    this.load = true;
    // this.customVal = '';
    if (!this._shopReportDataService._shopsList) {
      this.router.navigate(['period'], {relativeTo: this.route.parent })
    }
    else {
      this.getSegmentsSqlite()
    }
  }

  private getSegmentsSqlite() {
    if (this.rbs) {
      this.rbs.setDownloadScreen();
    }
    this._getSegmSqlite.get()
      .subscribe((res: any) => {
        if (res['errMsg'] === 'Старые данные') {
          this.getSegments()
        } else {
          this._shopReportDataService._segmentsList = res.data['data'];
          let self = this;
          this._shopReportDataService._segmentsList = this._shopReportDataService._segmentsList.filter(function (a) {
           return self.filterSegmFunc(a)
          });
          this.sortMethod();
        }
      },
        (err: any) => {
          this.systemMessageService.systemErrorMessage = 'Не удалось забрать данные о сегментах из sqlite';
          this.getSegments()
    })
  }

  private getSegments(): void {
    this._getSegmentsList.get()
      .takeWhile(() => this.alive)
      .subscribe((res: any) => {
        this._shopReportDataService._segmentsList = res.data;
        let self = this;
        this._shopReportDataService._segmentsList = this._shopReportDataService._segmentsList.filter(function (a) {
           return self.filterSegmFunc(a)
        });
        this.setSegmentsSqlite();
        // this._setSegmSqlite.set(this._shopReportDataService._segmentsList);
        this.sortMethod();
      },
      (err: any) => {this.errMes(err)}
      )
  }

  private setSegmentsSqlite() {
    this._setSegmSqlite.set(this._shopReportDataService._segmentsList)
      .subscribe((res: any) => {
      },
        (err: any) => {this.systemMessageService.systemErrorMessage = 'Не удалось записать данные о сегментах в sqlite'})
  }

  private errMes(err) {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
    this.load = false;
  }

  private sortMethod() {
    let self = this;
    this._shopReportDataService._segmentsList.sort(function (a: Object, b: Object ): number {
      return self.sortFunction.call(self, a, b)
    });
      this._shopReportDataService._shopsList.sort(function (a: Object, b: Object): number {
        return self.sortFunction.call(self, a, b)
      });
    if (this.rbs) {
      this.rbs.finalScreen();
      this.load = false;
    }
  }

  chooseSegment (value) {
    this._shopReportDataService._yOffset = window.scrollY;
    if (typeof value === 'string') {
      this._shopReportDataService._segmentChosen = {};
      this._shopReportDataService._shopChosen = {};
      // if (value === 'shop') {
      //   this._shopReportDataService._optSelect = 'shop'
      // }
      // else {
      //   this._shopReportDataService._optSelect = 'all'
      // }
      this._shopReportDataService._optSelect = 'all'
    }
    else {
      if (value.segmentName) {
        this._shopReportDataService._segmentChosen = value;
        this._shopReportDataService._optSelect = 'segment';
        this._shopReportDataService._shopChosen = {};
      }
      else {
        this._shopReportDataService._shopChosen = {
          'olapCode': value.olapCode,
          'shopNumb': value.name.slice(-2),
          'name': value.name
        };
        this._shopReportDataService._optSelect = 'shop';
        this._shopReportDataService._segmentChosen = {};
      }
    }
    if (this._shopReportDataService._dateSelector === 'day' || this._shopReportDataService._dateSelector === 'month') {
      this.navPoint = 'period';
    }
    else {
      if (!this._shopReportDataService) {
        this._shopReportDataService._dateSelector = 'day';
        this.navPoint = 'period';
      }
      else  {
        this.navPoint = 'today'
      }
    }
     this.router.navigate([this.navPoint], { queryParams: {mode: this._shopReportDataService._dateSelector},
      relativeTo: this.route.parent } )
  }

  private sortFunction (a: Object, b: Object): number {
    let first: number;
    let second: number;
    let resp = 0;
    if (a['segmentName']) {
      first = parseInt(a['segmentName'].slice(0, 3));
      second = parseInt(b['segmentName'].slice(0, 3));
    }
    else if (a['name']) {
      first = parseInt(a['name'].slice(-2));
      second = parseInt(b['name'].slice(-2));
    }
    first = first ? first : 0;
    second = second ? second : 0;

    if (!first) {
      return 1
    }
    else if (!second) {
      return -1
    }
    else {
      if (first > second) {
        resp = 1
      }
      else if (first < second) {
        resp = -1
      }
    }
    return resp;
  }

  private filterSegmFunc(a) {
    let num = a['segmentName'].split(' ');
    if (num.length < 1) {
      return false
    } else {
      num = parseInt(num[0]);
      if (!num) {
        return false
      } else if (num > 500) {
        return false
      } else {
        return true
      }
    }
  }

  ngOnDestroy (): void {
    this.alive = false
  }

  ngAfterViewChecked() {
    window.scrollTo(0, this._shopReportDataService._yOffset)
  }
}
