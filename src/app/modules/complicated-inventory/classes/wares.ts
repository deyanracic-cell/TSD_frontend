export class Wares {
  name: string;
  amount: number;
  code: string;
  unit: Object;
  weightbarcode: boolean;
  barcode: string;
  visible: boolean;
  compoundAlcohol: boolean;
  quantityControlMarks: number

  constructor(name, amount, code, unit, weightbarcode, barcode, visible, compoundAlcohol=false, quantityControlMarks=0) {
    this.name = name;
    this.amount = amount;
    this.code = code;
    this.unit = unit;
    this.weightbarcode = weightbarcode;
    this.barcode = barcode;
    this.visible = visible;
    this.compoundAlcohol = compoundAlcohol
    this.quantityControlMarks = quantityControlMarks
  }

}
