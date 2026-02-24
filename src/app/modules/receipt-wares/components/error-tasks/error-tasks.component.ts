import {Component, OnInit, ViewChild} from '@angular/core';
import {StoreReceiptService} from "../../store/store-receipt.service";
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";

@Component({
  selector: 'app-error-tasks',
  templateUrl: './error-tasks.component.html',
  styleUrls: ['./error-tasks.component.css']
})
export class ErrorTasksComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    public store: StoreReceiptService,
  ) {
  }

  ngOnInit() {
  }
}
