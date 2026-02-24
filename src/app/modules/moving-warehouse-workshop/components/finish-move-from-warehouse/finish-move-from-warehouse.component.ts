import { ViewChild } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { ApiWarehouseService } from '../../services/api-warehouse.service';
import { StoreWarehouseService } from '../../store/store-warehouse.service';
import { CompleteModalComponent } from '../common/complete-modal/confirm-modal.component';

@Component({
  selector: 'app-finish-move-from-warehouse',
  templateUrl: './finish-move-from-warehouse.component.html',
  styleUrls: ['./finish-move-from-warehouse.component.css']
})
export class FinishMoveFromWarehouseComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;


  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public store: StoreWarehouseService,
    public services: ApiWarehouseService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
  }

  redirectBack() {
    this.router.navigate(['movements-wares'], { relativeTo: this.route.parent });
  }

  redurectStart() {
    this.router.navigate(['./'], { relativeTo: this.route.parent });
  }

  completionToTheMove(param: string){
    this.rbs.setDownloadScreen();
    this.services.completeMovingFromWarehouse(this.store.movingFromWarehouse.guid, param).subscribe(()=>{
      this.rbs.finalScreen();
      this.redurectStart();
    });
  }

  // Отвечает за отображения сообщения в диалоговом окне.
  messageDisplay() {
    const isPiking = this.store.warehouseRequirementWares.every((item)=>{
      return item.fact == item.plan
    })
    const stringIfNotSelected =  "После завершения, изменить состав сформированного  перемещения будет не возможно.  Завершить?";
    const stringIfSelected = "Не все позиции отсканированы";
    return isPiking ? stringIfNotSelected :  stringIfSelected
  }

  startDialog(submit: string, message?: string) {
    const dialogRef = this.dialog.open(CompleteModalComponent, {
      data: {
        message: message || this.messageDisplay(),
        cancel: "Закрыть",
        submit: submit
      },
    })
    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        submit === "Отменить" ? this.completionToTheMove("CLOSE"): this.completionToTheMove("DONE")
      }
    })
  }
}
