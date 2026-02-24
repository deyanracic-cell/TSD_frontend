import {Component, OnInit, ViewChild} from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { GetDataService } from "../../services/get-data.service";
import { StorageService } from "../../services/storage.service";
import {BarcodeService} from "../../../shared/services/barcode.service";
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {SystemMessageService} from "../../../shared/services/system-message.service";

@Component({
  selector: 'app-not-accepted-wares',
  templateUrl: './not-accepted-wares.component.html',
  styleUrls: ['./not-accepted-wares.component.css']
})
export class NotAcceptedWaresComponent implements OnInit {
  public not_accepted_wares = [];

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private _router: Router,
    private _route: ActivatedRoute,
    private _get_data: GetDataService,
    private _storage_service: StorageService,
    private _barcodeService: BarcodeService,
    private _systemMesService: SystemMessageService
  ) { }

  ngOnInit() {
    // this.getNotAcceptedAlcohol()
  }



  private getNotAcceptedAlcohol(code) {
    this._get_data.getNoAcceptedWares(this._storage_service.task.guid, code)
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.not_accepted_wares = res.series;
            this.finish();
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }


  public handleScan (scan) {
    this.not_accepted_wares = [];
    this.rbs.setDownloadScreen();
    this._barcodeService.identifyBarcode(scan['value'])
      .subscribe(
        (res: any) => {
          if (!res.error) {
            this.handleScanBarcode(res);
          } else {
            this.finish(res.mes)
          }
        }, (err: any) => this.finish(err)
      )
  }

  private handleScanBarcode(res) {
    switch (res['barcodetype']) {
      case 'WARES':
        this.handleWaresIsScanned(res);
        return;
      default:
        this.finish('Неверный тип ШК')
    }
  }

  private handleWaresIsScanned(res) {
    if (res.data['alcohol']) {
      this.getNotAcceptedAlcohol(res.data['code'])
    } else {
      this.finish('Необходимо отсканировать алкоголь')
    }
  }

  private finish(errMes = '', successMess = '') {
    if (errMes) {
      this._systemMesService.systemErrorMessage = errMes
    } else if (successMess) {
      this._systemMesService.systemSuccessMessage = successMess
    }
    this.rbs.finalScreen();
  }

  public goBack() {
    this._router.navigate(['task'], {relativeTo: this._route.parent})
  }

}
