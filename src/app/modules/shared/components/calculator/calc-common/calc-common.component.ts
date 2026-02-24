import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { CalculatorForPieceComponent } from "../modal/for-piece/calculator.component";
import { CalculatorForBoxComponent } from "../modal/for-box/calculator.component";
import { CalculatorForWeightComponent } from "../modal/for-weight/calculator.component";
import { CalculatorReceiptForWeightComponent } from "../modal/for-weight-receipt/calculator.component";
import { CalculatorForBoxWeightComponent } from "../modal/for-box-weight/calculator.component";
import { CalculatorForPieceUnitListComponent } from "../modal/for-piece-unit-list/calculator.component";
import {CalculatorForReconciliationComponent} from "../modal/for-reconciliation/calculator.component";

@Component({
  selector: "app-calc-common",
  templateUrl: "./calc-common.component.html",
  styleUrls: ["./calc-common.component.css"],
})
export class CalcCommonComponent implements OnInit {
  @Output()
  changeOn = new EventEmitter();
  //a

  @Output()
  cancelOn = new EventEmitter();

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  @ViewChild(CalculatorForPieceUnitListComponent)
  pieceCalcUnitList: CalculatorForPieceUnitListComponent;

  @ViewChild(CalculatorForBoxComponent)
  boxCalc: CalculatorForBoxComponent;

  @ViewChild(CalculatorForWeightComponent)
  weightCalc: CalculatorForWeightComponent;

  @ViewChild(CalculatorReceiptForWeightComponent)
  weightReceiptCalc: CalculatorReceiptForWeightComponent;

  @ViewChild(CalculatorForBoxWeightComponent)
  boxWeightCalc: CalculatorForBoxWeightComponent;

  @ViewChild(CalculatorForReconciliationComponent)
  reconciliationCalc: CalculatorForReconciliationComponent;

  constructor() {}

  ngOnInit() {}

  showModal(
    ware: {
      name: string;
      weightbarcode: boolean;
      unit: {
        name: string;
        ratio: number;
        main?: string;
      };
      unitList?: {
        name: string;
        ratio: number;
        main?: string;
      }[];
    },
    amount = 0,
    addPlus = true,
    flag_num?,
    unlockZero = false,
    useReceiptCalc = false
  ) {
    if (!ware["weightbarcode"]) {
      //  Не весовые калькуляторы
      if (ware["unit"]["name"] !== "шт" && ware["unit"]["name"] !== "л.") {
        // Коробочный
        return this.boxCalc.showWindow(
          ware.name,
          amount,
          addPlus,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero
        );
      } else if (ware.unitList) {
        // Штучный
        return this.pieceCalcUnitList.showWindow(
          ware.name,
          amount,
          addPlus,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero,
          ware.unitList
        );
      } else {
        // Штучный
        return this.pieceCalc.showWindow(
          ware.name,
          amount,
          addPlus,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero,
          flag_num
        );
      }
    } else {
      //  Весовые калькуляторы
      if (ware["unit"]["name"] !== "кг" && ware["unit"]["name"] !== "л.") {
        //  Весовой коробочные
        return this.boxWeightCalc.showWindow(
          ware.name,
          amount,
          addPlus,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero
        );
      } else {
        //  Весовой Штучный
        if (useReceiptCalc) {
          return this.weightReceiptCalc.showWindow(
            ware.name,
            amount,
            addPlus,
            0,
            ware["unit"]["ratio"],
            ware["unit"]["name"],
            unlockZero
          );
        } else {
          return this.weightCalc.showWindow(
            ware.name,
            amount,
            addPlus,
            0,
            ware["unit"]["ratio"],
            ware["unit"]["name"],
            unlockZero
          );
        }
      }
    }
  }

  // Эта функция временная заглушка и она используется только в компоненте "pallet-inventory-scanner"
  showModalOnly(ware: any, amount = 0, addPlus = true, unlockZero = false) {
    if (!ware["weightbarcode"]) {
      //  Не весовые калькуляторы
      if (ware["unit"]["name"] !== "шт" && ware["unit"]["name"] !== "л.") {
        // Коробочный
        return this.boxCalc.showWindow(
          ware.name,
          amount,
          addPlus,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero
        );
      } else {
        // Штучный
        return this.pieceCalc.showWindow(
          ware.name,
          amount,
          addPlus,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero
        );
      }
    } else {
      //  Весовые калькуляторы
      if (ware["unit"]["name"] !== "кг" && ware["unit"]["name"] !== "л.") {
        //  Весовой коробочные
        return this.boxWeightCalc.showWindow(
          ware.name,
          amount,
          addPlus,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero
        );
      } else {
        //  Весовой Штучный
        return this.weightCalc.showWindow(
          ware.name,
          amount,
          addPlus,
          0,
          ware["unit"]["ratio"],
          ware["unit"]["name"],
          unlockZero
        );
      }
    }
  }

  showModalReconciliation(
    ware: {
      barcodetype: string,
      barcode: string,
      code: string,
      name: string,
      unit: {
        name: string,
        ratio: number,
        main: string
      },
    }, amount = [0, 0, 0, 0, 0], activeInput = 0, addPlus = true, unlockZero = false) {
    return this.reconciliationCalc.showWindow(
      ware.name,
      ware.unit,
      amount,
      activeInput,
      addPlus,
      unlockZero
    );
  }
}
