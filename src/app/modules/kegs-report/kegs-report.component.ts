import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from '../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../shared/services/system-message.service';
import { IReport, IProduct } from './interfaces/report.interface';
import { KegsReportService } from './services/kegs-report-api.service';

@Component({
  selector: 'app-draft-beer-balance-report',
  templateUrl: './kegs-report.component.html',
  styleUrls: ['./kegs-report.component.css']
})
export class KegsReportComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent

  constructor(
    private api: KegsReportService,
    private sms: SystemMessageService
  ) {}

  ngOnInit() {
    this.displayKegsBalancesReport();
  }
  
  minimumBalance: number = 5;
  products: IProduct[] = [];

  displayKegsBalancesReport() {
    this.rbs.setDownloadScreen();
    this.api
      .getKegsReport()
      .subscribe(
        (res: IReport) => 
          {
            this.products = res.data
            this.rbs.finalScreen()
          },
        (err) => this.flowError(err)
      )
  }

  public remainsDiscovered() {
    return !!this.products.length;
  }

  private flowError(error: IReport): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }  

}
