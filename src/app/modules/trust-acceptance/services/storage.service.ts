import { Injectable } from '@angular/core';
import {TrustTask} from "../models/trust_task";
import {Tasks} from "../../complicated-inventory/enums/tasks.enum";
import {Product} from "../models/product";
import {Observable} from "rxjs/Observable";
import {MatDialog, MatDialogRef} from "@angular/material";
import {PickDateComponent} from "../../shared/components/pick-date/pick-date.component";

@Injectable()
export class StorageService {

  constructor(private dialog: MatDialog) {}

  public task: TrustTask;
  public product: Product;

  private palletBarcodeVal: string = '';
  get palletBarcode(): string {return this.palletBarcodeVal}
  set palletBarcode(value: string) {this.palletBarcodeVal = value}

  private returnPallet() {
    return this.palletBarcodeVal
  }

  public createProduct(product={}) {
    if (this.product) {
      this.product.kill()
    }
    this.product = new Product(product, this.returnPallet.bind(this), this.task)
  }

  public createTask(task={}) {
    if (this.task) {
      this.task.kill()
    }
    this.task = new TrustTask(task)
  }

  public pick_date(title: string, message: string): Observable<boolean> {
      let dialogRef: MatDialogRef<PickDateComponent>;

      dialogRef = this.dialog.open(PickDateComponent);
      dialogRef.componentInstance.title = title;
      // dialogRef.componentInstance.message = message;

      return dialogRef.afterClosed();
  }

}
