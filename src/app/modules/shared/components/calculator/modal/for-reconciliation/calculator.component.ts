import { Component, EventEmitter, Output, OnInit } from '@angular/core';

interface Unit {
  name: string;
  ratio: number;
  main?: string;
}

interface CalcInput {
  value: string;
  boxValue: string;
  showValue: string;
}

@Component({
  selector: 'calculator-for-reconciliation',
  templateUrl: './calculator.component.html'
})
export class CalculatorForReconciliationComponent implements OnInit {

  @Output() changeOn = new EventEmitter();
  @Output() cancelOn = new EventEmitter();

  _showWindow = false;
  fieldTitle = [
    'Калькулятор штучного товара',
    'Калькулятор весового товара',
    'Калькулятор коробочного товара'
  ];

  _title = '';
  private _errorMsg = '';

  // 'Фактическое количество'
  // 'Количество брака'
  // 'Количество просрочки'
  // 'Количество товара с критическим сроком годности'
  // 'Количество дефектов от ТК'
  fieldLabels = [
    'Факт',
    'Брак',
    'ИСГ',
    'КСГ',
    'БракТК'
  ];

  inputs: CalcInput[] = Array.from({ length: 5 }, () => ({
    value: '',
    boxValue: '',
    showValue: '',
  }));

  _ratioValue = 1;
  _ratioName = '';
  _ratioNameMain = '';
  _ratioNameShow = '';
  unlockZero = false;
  isActive = false;
  activeInput = 0;
  mod = 'шт';

  confirmVisible = false;
  private pendingSave = false; // флаг, что ждём подтверждения

  ngOnInit(): void {
    this.init();
  }

  public init(): void {
    this._showWindow = false;
    this.inputs.forEach(i => (i.value = i.boxValue = i.showValue = ''));
    this.activeInput = 0;
  }

  showWindow(
    title = '',
    unit: Unit = { name: '', ratio: 1 },
    vals: number[] = [],
    activeInput: number,
    addPlus = true,
    unlockZero = false
  ): void {
    this._showWindow = true;
    this._errorMsg = '';
    this._title = title || this._title;
    if (unit.name == '') {
      unit.name = 'шт'
      unit.main = 'шт'
    }
    this._ratioValue = unit.ratio;
    this._ratioName = unit.name;
    this._ratioNameMain = (unit && unit.main) ? unit.main : unit.name;
    this._ratioNameShow = unit.name;
    this.unlockZero = unlockZero;
    this.setActiveInput(activeInput !== 0 ? activeInput - 1 : activeInput)
    this.initMod()

    this.inputs = vals.map(v => ({
      value: addPlus ? `${v}+` : `${v}`,
      boxValue: addPlus
        ? `${Math.ceil(v / this._ratioValue)}+`
        : `${Math.ceil(v / this._ratioValue)}`,
      showValue: addPlus ? `${v}+` : `${v}`,
    }));
  }

  initMod(): void {
    this.mod = this._ratioName
    if (this._ratioName === 'кг' || this._ratioName === 'л.') {
      this._title = this.fieldTitle[1]
    } else if (this._ratioName === 'шт') {
      this._title = this.fieldTitle[0]
    } else if (this._ratioName === 'кор' ||
      this._ratioName === 'бл' ||
      this._ratioName === 'уп' ||
      this._ratioName === 'стяжка' ||
      this._ratioName === 'паллета' ||
      this._ratioName === 'ряд') {
      this._title = this.fieldTitle[2]
    }
  }

  get current(): CalcInput {
    return this.inputs[this.activeInput];
  }

  setActiveInput(i: number): void {
    this.activeInput = i;
  }

  updateSaveInput(input: string): void {
    const current = this.current;

    if (this.mod === this._ratioNameMain) {
      current.value = input;
      current.boxValue = this.calculateBox(input);
    } else {
      current.boxValue = input;
      current.value = this.calculateValue(input);
    }

    this.updateDisplay();
  }

  updateDisplay(): void {
    this.inputs.forEach((i, idx) => {
      i.showValue =
        this.mod === this._ratioNameMain ? i.value : i.boxValue;
    });
  }

  calcInputValue(arg: string): void {
    let result = ''
    const current = this.current;

    // Если после "+" ничего нет и нажали точку '.' подставляем "0."
    if (arg === '.') {
      if (current.showValue.endsWith('+')) {
        result = current.showValue + '0.';
        this.updateSaveInput(result);
        return;
      } else if (current.showValue === '0+0') {
        result = current.showValue + '.';
        this.updateSaveInput(result);
        return;
      }
    }

    if (this.checkInputLength(current.showValue, arg)) {
      this.updateSaveInput(current.showValue);
    } else {
      // Проверяем, есть ли '+0' в конце строки
      if (current.showValue.endsWith('+0')) {
        result = current.showValue.slice(0, -1) + arg
      } else {
        result = current.showValue + arg
      }
      this.updateSaveInput(result);
    }
  }

  checkInputLength(input: string, nextChar: string): boolean {
    const plusIndex = input.indexOf('+');
    if (plusIndex === -1) return false;

    const afterPlus = input.substring(plusIndex + 1);

    // Если вводят вторую точку — запрещаем
    if (nextChar === '.' && afterPlus.includes('.')) {
      return true;
    }

    const isFraction = afterPlus.includes('.');
    const parts = afterPlus.split('.');

    // ==============
    // Запрет второй точки
    // ==============
    if (nextChar === '.' && isFraction) return true;

    // ==========================================
    // 1) ЦЕЛОЕ ЧИСЛО (нет точки)
    // ==========================================
    // Запретить точку, если уже 4 цифры до точки
    if (nextChar === '.' && afterPlus.length >= 4) {
      return true;
    }

    if (!isFraction) {
      // Если точка — разрешаем начать дробное число
      if (nextChar === '.') return false;

      // Проверка длины целого (максимум 4 цифры)
      const newLength = afterPlus.length + 1;
      return newLength > 4;
    }

    // ==========================================
    // 2) ДРОБНОЕ ЧИСЛО
    // ==========================================
    const beforePoint = parts[0];
    const afterPoint = parts[1];

    // Максимум 3 цифры до точки
    if (beforePoint.length > 3) return true;

    // Ввод точки при дробном — запрещён
    if (nextChar === '.') return true;

    // Максимум 3 цифры после точки (ключевая проверка!)
    return afterPoint.length >= 3;

  }

  calcInputValueSlice(): void {
    const current = this.current;
    if (current.showValue.endsWith('+')) return;
    let result = current.showValue.slice(0, -1);
    if (result.endsWith('+')) {
      result = result + '0'
    }
    this.updateSaveInput(result);
  }

  changeMod(): void {
    this.isActive = !this.isActive;
    if (this.mod === this._ratioNameMain) {
      this.mod = this._ratioName;
      this._ratioNameShow = this._ratioNameMain;
    } else {
      this.mod = this._ratioNameMain;
      this._ratioNameShow = this._ratioName;
    }
    this.updateDisplay();
  }

  save(): void {
    const fact = parseFloat(this.safeEval(this.inputs[0].value) || '0');
    // если Факт 0 или пустой, то спрашиваем подтверждение
    if (fact === 0) {
      this.confirmVisible = true;
      this.pendingSave = true;
      return;
    } else {
      this.confirmSave();
    }
  }

  confirmSave(): void {
    const parsedValues = this.inputs.map(i =>
      parseFloat(this.safeEval(i.value) || '0')
    );
    this._showWindow = false;
    this.changeOn.emit({ values: parsedValues });
  }

  confirmYes() {
    if (this.pendingSave) {
      this.confirmVisible = false;
      this.confirmSave();
    }
  }

  confirmNo() {
    this.confirmVisible = false;
    this.pendingSave = false;
  }

  safeEval(expr: string): string {
    if (!expr) return '';
    try {
      const sanitized = expr.replace(/[^0-9+\-*/.]/g, '');
      // безопасный eval через Function
      return Function(`"use strict";return (${sanitized})`)().toString();
    } catch {
      return expr;
    }
  }

  calculateValue(value: string): string {
    const [boxes, remainder] = this.partsInput(value);
    return `${boxes}+${remainder * this._ratioValue}`;
  }

  calculateBox(value: string): string {
    const [boxes, remainder] = this.partsInput(value);
    return `${Math.ceil(boxes / this._ratioValue)}+${Math.ceil(
      remainder / this._ratioValue
    )}`;
  }

  partsInput(value: string): number[] {
    return value.split('+').map(v => parseFloat(v) || 0);
  }

  moveCursor(event: Event) {
    const input = event.target as HTMLInputElement;
    input.selectionStart = input.value.length;
    if (!input.value) return;

    // ищем знак "+"
    const plusIndex = input.value.indexOf('+');

    if (plusIndex >= 0) {
      // если после "+" есть цифры → курсор в конец
      if (plusIndex < input.value.length - 1) {
        input.selectionStart = input.selectionEnd = input.value.length;
      } else {
        // если только "0+" → курсор сразу после "+"
        input.selectionStart = input.selectionEnd = plusIndex + 1;
      }
    } else {
      // если "+" нет → курсор в конец
      input.selectionStart = input.selectionEnd = input.value.length;
    }
  }

  cancel(): void {
    this.cancelOn.emit();
    this._showWindow = false;
  }
}
