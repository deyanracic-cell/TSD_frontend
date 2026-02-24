import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { RestService } from 'app/modules/shared/services/rest.service';
import { SystemMessageService } from 'app/modules/shared/services/system-message.service';
import { map, tap, filter } from 'rxjs/operators';
import { ApiReceiptService } from '../../services/api-receipt.service';
import { CommonReceiptService } from '../../services/common.service';
import { StoreReceiptService } from '../../store/store-receipt.service';

@Component({
  selector: 'app-reasons-discrepancies',
  templateUrl: './reasons-discrepancies.component.html',
  styleUrls: ['./reasons-discrepancies.component.css']
})
export class ReasonsDiscrepanciesComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  isReasonsLoaded = false

  constructor(
    public store: StoreReceiptService,
    public apiServices: ApiReceiptService,
    public commonServices: CommonReceiptService,
    private sms: SystemMessageService,
    private _rest: RestService
  ) { }

  ngOnInit() {
    this.fillReasonsDiscrepancies()
  }

  /**
   * Заполняет список возможных причин расхождения приемки ВСД товара.
   */
  fillReasonsDiscrepancies() {
    this.store.reasonDiscrepancies = []
    this.rbs.setDownloadScreen()
    this.apiServices.getReasonsDiscrepancies()
      .pipe(
        filter((res) => this.commonServices.isReturnGeneralError(res))
      ).subscribe(
        (res) => {
          this.store.reasonDiscrepancies = res.rows
          this.isReasonsLoaded = true
          this.rbs.finalScreen()
        },
        (err) => this.flowError(err)
      )
  }

  flowError(error) {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }


  /** @method Обрабатчик изменения причины расхождения приемки товара.
   * @param {string} wareCode - код товара, для которого устанавливается причина расхожденя.
   * @param {any} event - объект события изменения причины расхождения, содержит код устанавливаемой причины.
   */
  changeReasonDiscrepancie(wareCode: string, event: any) {
    const reasonCode = parseInt(event.target.value);
    if (reasonCode === 0) return;

    this.rbs.setDownloadScreen()
    this.apiServices.setWareDiscrepancie(
      {
        userid: this._rest.auth.id,
        task: this.store.userTask.guid,
        barcode: wareCode,
        reason: reasonCode
      }
    ).pipe(
      filter((res) => this.commonServices.isReturnGeneralError(res))
    ).subscribe(
      (res) => this.rbs.finalScreen(),
      (err) => this.flowError(err)
    )

  }

}
