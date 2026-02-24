import {Component, Inject, OnInit, ViewChild} from '@angular/core';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { Router, ActivatedRoute } from '@angular/router';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ProductionService } from '../../services/production.service';
import {DOCUMENT} from "@angular/common";

@Component({
  selector: 'app-production',
  templateUrl: './production.component.html',
  styleUrls: ['./production.component.css']
})
export class ProductionComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  header: string;
  showStart: boolean;
  orderList: Array<Object>;
  isMercuryProduction = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
    public productionService: ProductionService,
    @Inject(DOCUMENT)
    private document: Document
  ) {
    this.isMercuryProduction = this.document.location.href.search("productionmercury") >= 0;
  }



ngOnInit() {
    this.showStart = false;
    this.header = 'Получение информации';
    this.orderList = [];
    this.systemMessageService.clearMessages();
    this.productionService.clearServiceStorage();
    this.getActiveDocument();
  }

  private getActiveDocument(): void {
    this.rbs.setDownloadScreen();
    this.productionService.getActiveDocument(this.isMercuryProduction).subscribe(
      (res: any) => this.handleGetActiveDocument(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleGetActiveDocument(ans: any): void {
    if (!ans.error) {
      if (!ans.baseNumber && ans.number) {
        this.productionService.activeDocument = ans;
        this.rbs.finalScreen();
        this.router.navigate(['scanner'], { relativeTo: this.route.parent });
      } else {
        this.productionService.getInternalOrders().subscribe(
          (res: any) => {
            if (!res.error) {
              if (res.docs) {
                this.orderList = res.docs;
              }
              if (ans.number) {
                this.productionService.activeDocument = ans;
                if (ans.baseNumber && this.orderList.length > 0) { // WARN: if no internal order for production task based on order -> ???
                  this.productionService.internalOrder = this.orderList.find(function (element, index, array) {
                    return element['num'] === ans.baseNumber;
                  });
                }
                this.router.navigate(['scanner'], { relativeTo: this.route.parent });
              } else {
                this.header = 'Выберите задачу';
                this.showStart = true;
              }
              this.rbs.finalScreen();
            } else {
              this.handleError(res.mes);
            }
          },
          (err: any) => this.handleError(err)
        );
      }
    } else {
      this.handleError(ans.mes);
    }
  }

  startInternalTask(order): void {
    this.productionService.internalOrder = order;
    this.startNewTask(order.num);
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
