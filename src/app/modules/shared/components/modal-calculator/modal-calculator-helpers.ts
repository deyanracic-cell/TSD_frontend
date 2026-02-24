import { FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { combineLatest, Subscription } from 'rxjs';
import { filter, map } from 'rxjs/operators';

export enum CalculatorMessage {
  emptyValue = 'Ошибка - пустое значение',
  wrongValue = 'Не корректное значение',
}

export function calculateInput(str: string): number|null {
  try {
    if (typeof str === 'string' && !str.length) {
      return 0;
    }
    if (/^[0-9+-/*]+$/.test(str)) {
      let input = str;
      const matchings = str.match(/^([0-9+-/*]+)([+-/*]$)/);
      if (matchings && matchings[1]) {
        input = matchings[1];
      }
      const calculation = new Function('return ' + input);
      const result = calculation();
      if (result > 0) {
        return result;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}

function valueValidator(control: FormControl): {[key: string]: any} | null {
  return calculateInput(control.value) === null ? {'valueValidator': {value: control.value}} : null;
}

export class CalculatorInput {
  readonly input: string;
  name: string;
  placeholder: string;
  formControl: FormControl;
  errors: Object;
  priority: number;
  hint: string;

  constructor(params: {
    name?: string,
    input?: string,
    validators?: ValidatorFn[],
    errors?: Object,
    priority?: number,
    hint?: string
  } = {}) {
    this.input = params.input || '';
    this.name = params.name || '';
    this.formControl = new FormControl(
      this.input,
      params.validators || []
    );
    this.errors = params.errors || {};
    this.priority = params.priority || 1;
    this.hint = params.hint;
  }

  get value(): number {
    return calculateInput(this.formControl.value) || 0;
  }

  get errorKeys(): Array<string> {
    return Object.keys(this.errors);
  }

  calculate(): number {
    this.formControl.patchValue(this.value.toString() || '');
    return this.formControl.value || 0;
  }

  backspace(): void {
    this.formControl.patchValue(
      this.formControl.value.toString().substr(0, this.formControl.value.length - 1)
    );
  }

  clear(): void {
    this.formControl.patchValue('');
  }

  addValue(value: string): void {
    this.formControl.patchValue(this.formControl.value + value);
  }
}

export class CalculatorValue {
  value: CalculatorInput;
  modes: Array<string>;

  constructor(valueInput?: string, addPlus?: boolean) {
    this.value = new CalculatorInput({
      name: 'Значение',
      validators: [
        Validators.required,
        valueValidator
      ],
      errors: {
        required: CalculatorMessage.emptyValue,
        valueValidator: CalculatorMessage.wrongValue,
      },
      hint: 'Значение калькулятора'
    });
    this.value.formControl.setValue((valueInput || '') + (addPlus && valueInput ? '+' : ''));
  }

  setModes(): void {
    this.modes = Object.keys(this)
      .filter(key => this[key] instanceof CalculatorInput)
      .sort((a, b) => this[b].priority - this[a].priority);
  }
}

export class BoxCalculatorValue extends CalculatorValue {

  boxValue: CalculatorInput;
  boxTemp: {value: string, subscription?: Subscription};
  ratio: number;
  calculateBox: () => number;
  switchMode: (mode: string) => void;

  constructor(valueInput?: string, addPlus?: boolean, ratio = 1) {
    super(valueInput || '', addPlus || false);
    this.construct(valueInput || '', addPlus || false, ratio);
  }

  construct(valueInput?: string, addPlus?: boolean, ratio = 1): void {
    this.boxTemp = {value: this.value.value.toString()};
    this.boxValue = new CalculatorInput({
      name: 'К-во кор',
      validators: [valueValidator],
      errors: {valueValidator: CalculatorMessage.wrongValue},
      priority: 2,
      hint: 'Количество коробок'
    });
    this.calculateBox = (): number => {
      if (this.boxValue.formControl.valid) {
        const value = this.boxValue.value * this.ratio;
        this.value.formControl.patchValue(this.boxTemp.value + '+' + value.toString());
        return value;
      }
      return null;
    };
    this.boxValue.addValue = (value: string): void => {
      this.boxValue.formControl.patchValue(this.boxValue.formControl.value + value);
      this.calculateBox();
    };
    this.boxValue.clear = (): void => {
      this.boxValue.formControl.patchValue('');
      this.value.formControl.patchValue('');
    };
    this.boxValue.backspace = (): void => {
      this.boxValue.formControl.patchValue(
        this.boxValue.formControl.value.substring(0, this.boxValue.formControl.value.length - 1)
      );
      this.calculateBox();
    };
    this.ratio = ratio;
    this.setModes();
    this.switchMode = (mode: string) => {
      switch (mode) {
        case 'value':
          /*this.value.formControl.setValue(this.boxTemp.value);
          this.boxTemp.subscription = this.value.formControl.valueChanges
            .subscribe(
              value => value && (this.boxTemp.value = calculateInput(value).toString())
            );*/
          break;
        case 'boxValue':
        default:
          this.boxTemp.value = this.value.value.toString();
          this.calculateBox();
          /*if (this.boxTemp.subscription) {
            this.boxTemp.subscription.unsubscribe();
          }*/
          break;
      }
    }
  }
}

export class WeightCalculatorValue extends CalculatorValue {

  tareWeight: CalculatorInput;
  tareQuantity: CalculatorInput;
  gross: CalculatorInput;
  weightTemp: {value: string, subscription?: Subscription};
  switchWeightMode: (mode: string) => void;

  formGroup: FormGroup;
  calculateValue: () => number;

  constructor(valueInput?: string, addPlus?: boolean) {
    super(valueInput || '', addPlus || false);
    this.construct(valueInput || '', addPlus || false);
  }

  construct(valueInput?: string, addPlus?: boolean): void {
    this.weightTemp = {value: '', subscription: null};
    this.tareWeight = new CalculatorInput({name: 'Вес тары', priority: 0, hint: 'Вес одной ед. товара'});
    this.tareQuantity = new CalculatorInput({name: 'К-во тары', priority: 0, hint: 'Кол-во ед. товара'});
    this.gross = new CalculatorInput({name: 'Брутто', priority: 0, hint: 'Общий вес'});
    this.setModes();
    const group = {};
    this.modes.forEach(field => group[field] = this[field].formControl);
    this.formGroup = new FormGroup(group);
    this.calculateValue = (): number => {
      const result = this.gross.value - this.tareWeight.value * this.tareQuantity.value;
      this.value.formControl.patchValue(this.value.value.toString());
      return result;
    };
    combineLatest(
      this.tareWeight.formControl.valueChanges,
      this.tareQuantity.formControl.valueChanges,
      this.gross.formControl.valueChanges,
    ).pipe(
      map(([tareWeight, tareQuantity, gross]) => {
        return [calculateInput(tareWeight), calculateInput(tareQuantity), calculateInput(gross)];
      }),
      filter(([tareWeight, tareQuantity, gross]) => !!tareWeight && !!tareQuantity && !!gross)
    ).subscribe(([tareWeight, tareQuantity, gross]) => {
      const value = gross - tareWeight * tareQuantity;
      this.value.formControl.patchValue(this.weightTemp.value + '+' + value.toString());
    });
    this.switchWeightMode = (mode: string) => {
      if (mode !== 'value' && !this.weightTemp.value) {
        this.value.formControl.setValue(this.value.value.toString());
        this.weightTemp.value = this.value.formControl.value;
      } else if (mode === 'value') {
        this.weightTemp.value = null;
      }
    };
  }
}

export class BoxWeightCalculatorValue extends CalculatorValue {
  boxValue: CalculatorInput;
  ratio: number;
  calculateBox: () => number;
  switchMode: (mode: string) => void;
  switchWeightMode: (mode: string) => void;

  tareWeight: CalculatorInput = new CalculatorInput({name: 'Вес тары'});
  tareQuantity: CalculatorInput = new CalculatorInput({name: 'К-во тары'});
  gross: CalculatorInput = new CalculatorInput({name: 'Брутто'});

  formGroup: FormGroup;
  calculateValue: () => number;

  constructor(valueInput?: string, addPlus?: boolean, ratio = 1) {
    super(valueInput || '', addPlus || false);
    BoxCalculatorValue.prototype.construct.bind(this)(valueInput || '', addPlus || false, ratio);
    WeightCalculatorValue.prototype.construct.bind(this)(valueInput || '', addPlus || false, ratio);
  }
}
