import {Component, OnInit, Output, EventEmitter} from '@angular/core';
import {TimeTypeService} from "../../../services/time-type.service";
import {SystemMessageService} from "../../../../shared/services/system-message.service";
import {CheckTimeRangeService} from "../../../services/checkDateRange.service";

@Component({
  selector: 'app-keyboard-parttime-modal',
  templateUrl: './keyboard-modal.html',
  styleUrls: ['./keyboard-modal.css'],
})
export class KeyboardModalParttimeComponent implements OnInit {

  @Output()
  changeOn = new EventEmitter();
  showWindow: boolean;
  amount: string;
  disabled = false;
  data: any;
  date: any;
  type: string;  // тип выбранный из вып списка
  typeCurrent: string;
  turnoutCode = 'Я'
  maxStars = 5;
  ratingChanged: EventEmitter<number> = new EventEmitter<number>();
  highlightedRating = 0;
  rating = 0;
  employeeName: string;
  employeeNameGuid: string;
  currentAction: string;
  params: any;
  direction: string;
  activeInput: string; // переменная для обозначения активного input
  input: string; // переменная для хранения введенного значения из активного input
  dayNumber: string;
  nightNumber: string;
  errorMes = "";
  errorDecimal = false;
  displayInteger = "";
  private currentInputPos: HTMLInputElement | null = null;
  private caretPos = 0;

  constructor(
    public _timeTypeService: TimeTypeService,
    private sms: SystemMessageService,
    public checkTimeRange: CheckTimeRangeService
  ) {}

  ngOnInit(): any {
    this.showWindow = false
    this.enableElement()
  }

  enableElement () {
    this.rating = 0
    this.ratingChanged.emit(this.rating)
    this.disabled = false
    this.amount = ''
  }

  disableElement () {
    this.disabled = true
    this.rating = 0
    this.ratingChanged.emit(this.rating)
    this.amount = '0'
    this.nightNumber = '0'
    this.dayNumber = '0'
  }

  onChangeType(value: any) {
    this.typeCurrent = value
    if (value !== this.turnoutCode) {
      this.disableElement()
    } else {
      this.enableElement()
    }
  }

  get stars() {
    return Array(this.maxStars);
  }

  rate(rating: number): void {
    this.rating = rating;
    this.ratingChanged.emit(this.rating);
  }

  highlight(rating: number): void {
    this.highlightedRating = rating;
  }

  resetHighlight(): void {
    this.highlightedRating = 0;
  }

  updateCaretPosition(input: HTMLInputElement): void {
    this.caretPos = input.selectionStart || 0;
  }

  setActiveInput(input: string) {
    this.activeInput = input;
  }

  addToInput(x: string, saveNumber: string): string {
    const input = this.currentInputPos;
    const value = saveNumber.slice(0, this.caretPos) + x + saveNumber.slice(this.caretPos);
    this.updateCursor(input, x)
    return this.formattingInput(value)
  }

  updateCursor(input: HTMLInputElement, number: string) {
    // После обновления модели — вернуть курсор
    setTimeout(() => {
      const newCaretPos = this.caretPos + number.length;
      if (input) {
        input.setSelectionRange(newCaretPos, newCaretPos);
      }
      this.caretPos = newCaretPos;
    });
  }

  formattingInput(value: string): string {
    // Заменяем запятую на точку
    value = value.replace(',', '.');

    // Оставляем только цифры и один разделитель
    const parts = value.split('.');
    let integerPart = parts[0].replace(/\D/g, '');

    let decimalPart = '';
    if (parts.length > 1 && parts[1]) {
      decimalPart = parts[1].replace(/\D/g, '');
    }

    // Удаляем ведущий 0 в целой части, если больше одного символа
    if (integerPart.length > 1 && integerPart.startsWith('0')) {
      integerPart = integerPart.slice(1);
    }

    // Ограничиваем целую часть до 2 символов
    integerPart = this.symbolLimit(integerPart);
    this.displayInteger = integerPart

    if (decimalPart) {
      // Удаляем ведущий 0, если это не единственный символ
      if (decimalPart.length > 1 && decimalPart.startsWith('0')) {
        decimalPart = decimalPart.slice(1);
      }

      // Ограничиваем до одного символа
      decimalPart = decimalPart.slice(0, 1);

      value = `${integerPart}.${decimalPart}`;
    } else {
      if (value.includes(".")) {
        value = integerPart + '.';
      } else {
        value = integerPart;
      }
    }
    return value
  }

  checkInputFull(): boolean {
    switch (this.activeInput) {
      case 'day':
        return this.dayNumber === ''
      case 'night':
        return this.nightNumber === ''
      default:
        return this.amount === ''
    }
  }

  commandToDirection(number: string, command: string): void {
    switch (this.activeInput) {
      case 'day':
        if (command === 'add') {
          this.dayNumber = this.addToInput(number, this.dayNumber);
        } else if (command === 'clear') {
          this.dayNumber = ''
        }
        break;
      case 'night':
        if (command === 'add') {
          this.nightNumber = this.addToInput(number, this.nightNumber);
        } else if (command === 'clear') {
          this.nightNumber = ''
        }
        break;
      default:
        if (command === 'add') {
          this.amount = this.addToInput(number, this.amount);
        } else if (command === 'clear') {
          this.amount = ''
        }
    }
  }

  cancel() {
    this.showWindow = false;
  }

  public open(employee: any, x: any, action: string, noRestrict: boolean, date?: any) {
    this.dayNumber = ''
    this.nightNumber = ''
    this.amount = ''
    this.activeInput = ''
    this.typeCurrent = this.turnoutCode
    if (!noRestrict) {
      if (!this.checkTimeRange.checkTimeRange(date)) {
        this.showWindow = false
        this.sms.systemErrorMessage = 'Период табелирования прошедшего с одного дня от текущей даты закрыт';
        return
      }
    }
    this.showWindow = true
    this.currentAction = action
    switch (this.currentAction) {
      case 'outsourcing':
        this.data = x
        this.employeeName = employee.name
        this.employeeNameGuid = employee.nameGuid
        this.direction = x.typeWork
        break
      case 'partttime':
        this.employeeName = employee
        this.data = {
          shift: x.Shift,
          name: x.Name,
          position: x.Position,
          division: x.Division,
          timestart: x.TimeStart,
          timeend: x.TimeEnd,
          workhours: x.WorkHours,
          evaluation: x.Evaluation
        };
        this.data.externalMarket = true
        this.date = date;
        this.direction = this.data.position
        break
    }
    this.enableElement()
  }

  checkInput(input: string): boolean {
    this.errorDecimal = false;

    if (this.typeCurrent !== this.turnoutCode) {
      this.errorMes = '';
      return false;
    }

    if (input === '') {
      this.errorMes = 'Поле должно быть заполнено';
      return true;
    }

    const value = Number(input);
    if (value === 0) {
      this.errorMes = 'Нельзя табелировать нулем';
      return true;
    }

    if (value > 12) {
      this.errorMes = 'Нельзя табелировать более 12 часами';
      return true;
    }

    if (input.includes('.')) {
      const [hours, minutes = ''] = input.split('.');

      if (hours === '') {
        this.errorMes = 'Введите часы';
        return true;
      }

      if (minutes === '') {
        this.errorMes = 'Введите минуты';
        this.errorDecimal = true;
        return true;
      }

      if (minutes !== '5') {
        this.errorMes = `Доступна установка только на ${this.displayInteger}.5`;
        this.errorDecimal = true;
        return true;
      }

      if (Number(hours) > 12) {
        this.errorMes = 'Нельзя табелировать более 12 часами';
        return true;
      }
    }
    this.errorMes = '';
    return false;
  }

  checkSetTime(): boolean {
    if (this.typeCurrent !== this.turnoutCode) return false;
    if (this.activeInput === 'day' || this.activeInput === 'night') {
      const invalidDay = this.isInvalidNumber(this.dayNumber);
      const invalidNight = this.isInvalidNumber(this.nightNumber);
      return (invalidDay && invalidNight) || this.rating === 0 || this.errorDecimal;
    }
    return this.isInvalidNumber(this.amount) || this.rating === 0;
  }

  isInvalidNumber(value: string): boolean {
    if (value.includes('.')) {
      const [intPart] = value.split('.');
      return intPart === '' || Number(intPart) === 0 || Number(intPart) > 12;
    }
    return value === '' || Number(value) === 0 || Number(value) > 12;
  }

  symbolLimit(value: string): string {
    return value.length > 2 ? value.slice(0, 2) : value
  }

  onNumberInput(event: Event, externalMarket: boolean) {
    const input = event.target as HTMLInputElement;

    const value = input.value;
    input.value = this.formattingInput(value);

    if (!externalMarket) {
      this.dayNumber = value
    } else {
      this.amount = value;
    }
  }

  setTime(): void {
    switch (this.currentAction) {
      case 'partttime':
        this.params = {
          guid: this.data.shift,
          evaluation: this.rating,
          date: this.date,
          workhours: this.amount,
        }
        break
      case 'outsourcing':
        this.params = {
          presence_view: this.typeCurrent,
          nameGuid: this.employeeNameGuid,
          element: this.data,
          update: {
            rating: this.rating,
            ...((this.dayNumber && this.dayNumber.trim() !== '') &&
              {
                presence: this.dayNumber
              }),  // Записываем presence, если dayNumber не пустой
            ...((this.nightNumber && this.nightNumber.trim() !== '') &&
              {
                presenceNight: this.nightNumber
              }), // Записываем presenceNight, если nightNumber не пустой
            ...((this.amount && this.amount.trim() !== '') &&
              {
                presence: this.amount
              })
          }
        }
        break
    }

    // эмитим событие, которое перехватит наш компонент-родитель
    this.changeOn.emit({
      isForType: true,
      params: this.params
    });

    this.showWindow = false;
  }
}
