import { Injectable } from '@angular/core';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material';
import { ModalCalculatorWeightComponent } from '../components/modal-calculator/modal-calculator-weight/modal-calculator-weight.component';
import { ModalCalculatorPieceComponent } from '../components/modal-calculator/modal-calculator-piece/modal-calculator-piece.component';
import {
  ModalCalculatorBoxWeightComponent
} from '../components/modal-calculator/modal-calculator-box-weight/modal-calculator-box-weight.component';
import {
  ModalCalculatorBoxPieceComponent
} from '../components/modal-calculator/modal-calculator-box-piece/modal-calculator-box-piece.component';
import { ComponentType } from '@angular/cdk/portal';

@Injectable({
  providedIn: 'root'
})
export class CalculatorService {

  private _opened: boolean;

  constructor(
    private dialog: MatDialog,
  ) { }

  get opened(): boolean {
    return this._opened;
  }

  open(ware: {
    name: string,
    weightbarcode: boolean,
    unit: {name: string, ratio: number, main?: string},
  }|Object, amount?: number, addPlus?: boolean, data?: MatDialogConfig): MatDialogRef<any> {
    const dialogConfig: MatDialogConfig = data || {}; // data - always object
    const dataConfig: Object = {
      ...(dialogConfig['data'] || {}),
      ...ware,
      amount: amount ? amount.toString() : '0',
      addPlus: addPlus || true
    };
    const config: MatDialogConfig = {
      ...data,
      data: dataConfig,
      minWidth: '100vw',
      height: '100vh'
    };
    if (!ware['weightbarcode']) {
      //  Не весовые калькуляторы
      if (ware['unit']['name'] !== 'шт' && ware['unit']['name'] !== 'л.') {
        // Коробочный
        return this.openCalculator(ModalCalculatorBoxPieceComponent, config);
      } else {
        // Штучный
        return this.openCalculator(ModalCalculatorPieceComponent, config);
      }
    } else {
      //  Весовые калькуляторы
      if (ware['unit']['name'] !== 'кг' && ware['unit']['name'] !== 'л.') {
        //  Весовой коробочные
        return this.openCalculator(ModalCalculatorBoxWeightComponent, config);
      } else {
        //  Весовой Штучный
        return this.openCalculator(ModalCalculatorWeightComponent, config);
      }
    }
  }

  private openCalculator(component: ComponentType<any>, config: MatDialogConfig): MatDialogRef<any> {
    this._opened = true;
    const dialog = this.dialog.open(component, config);
    dialog.afterClosed().subscribe(() => this._opened = false);
    return dialog;
  }
}
