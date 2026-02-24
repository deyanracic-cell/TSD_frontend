import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { Router, ActivatedRoute } from '@angular/router';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ProductionMercuryService } from '../../services/production-mercury.service';
import {DOCUMENT} from "@angular/common";
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-production',
  templateUrl: './production-mercury.component.html',
  styleUrls: ['./production-mercury.component.css']
})
export class ProductionMercuryComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  header = 'Получение информации';
  showStart = false;
  isMercuryProduction = true;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
    public productionService: ProductionMercuryService,
    @Inject(DOCUMENT)
    private document: Document
  ) { }



ngOnInit() {
    this.systemMessageService.clearMessages();
    this.productionService.clearServiceStorage();
    this.getActiveDocument();
  }

  private getActiveDocument(): void {
    this.rbs.setDownloadScreen();
    this.productionService.getActiveDocument(this.isMercuryProduction)
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        (res: any) => this.handleGetActiveDocument(res),
        (err: any) => this.handleError(err)
      );
  }

  private handleGetActiveDocument(ans: any): void {
    if (ans.error) {
      this.handleError(ans.mes);
      return;
    }

    // Активного документа нет, предлагаем создать.
    if (!ans.number) {
      this.showStart = true;
      return;
    }

    this.productionService.activeDocument = ans;
    this.rbs.finalScreen();
    this.router.navigate(['scanner'], { relativeTo: this.route.parent });
  }

  startNewTask(order = ''): void {
    this.rbs.setDownloadScreen();
    this.productionService.createDocument(order, this.isMercuryProduction).subscribe(
      (res: any) => this.handleCreateDocument(res),
      (err: any) => this.handleError(err)
    )
  }

  private handleCreateDocument(ans: any): void {
    if (!ans.error) {
      this.productionService.activeDocument = ans;
      this.rbs.finalScreen();
      this.router.navigate(['scanner'], { relativeTo: this.route.parent });
    } else {
      this.handleError(ans.mes);
    }
  }

  private handleError(err: any): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

}
