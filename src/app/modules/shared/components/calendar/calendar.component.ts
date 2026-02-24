import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormControl, Validators} from "@angular/forms";
import {MatDatepickerInputEvent} from '@angular/material';
import {SystemMessageService} from "../../services/system-message.service";

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
  @Output()
  event = new EventEmitter();

  isInvalid = new FormControl({'invalidDate': false }, [Validators.required]);
  isManualInput = true;
  saveDate = ''
  clearClicked: boolean;
  selectDate: Date;
  errorMes = ''
  _showWindow = false;

  constructor(private sms: SystemMessageService) { }

  ngOnInit() {}

  public cancel(): void {
    this._showWindow = false;
    this.event.emit(null);
  }

  private createEmit(date: string): Object {
    const emit: Object = {
      date: date,
    };
    return emit;
  }

  public ok(): void {
    this._showWindow = false;
    if (!this.isInvalid.hasError('invalidDate')) {
      this.event.emit(this.createEmit(this.saveDate));
    } else {
      this.sms.systemErrorMessage = "Некорректный формат даты"
    }
  }

  public open(date: string): void {
    this._showWindow = true;
    const partNumDate = this.converToNumber(date);
    this.selectDate =  new Date(partNumDate[2], partNumDate[1] - 1, partNumDate[0]);
    this.saveDate = date;
    // ждём пока Angular отрисует модалку
    setTimeout(() => {
      const input = document.querySelector('.modal input[matInput]') as HTMLInputElement;
      if (input) {
        input.value = this.saveDate;
      }
    });
  }

  converToNumber(input: string): number[] {
    return input.split('.').map(v => Number(v));
  }

  // Срабатывает при вводе
  onManualInput(event: Event) {
    const input = event.target as HTMLInputElement;
    this.isManualInput = true;
    this.saveDate = this.inputProcess(input, this.saveDate);
    input.value = this.saveDate;
  }

  // Расставляем точки при вводе даты
  addToDotToDate(date: string): string {
    // Разбиваем на части: ДД, ММ, ГГГГ
    const partsDate = date.split('.');
    let day = partsDate[0] || '';
    let month = partsDate[1] || '';
    let year = partsDate[2] || '';

    if (day.length > 2 && !month && !year) {
      month = day.substring(2, day.length)
      day = day.substring(0, 2)
    }
    if (month.length > 2 && !year) {
      year = month.substring(2, month.length)
      month = month.substring(0, 2)
    }

    let formattedValue = day
    if (month || year) formattedValue += '.' + month;
    if (year) formattedValue += '.' + year;
    return formattedValue
  }

  dateEvent(event: MatDatepickerInputEvent<Date>) {
    if (!this.isManualInput) {
      this.saveDate = event.value.getDate() + '.' + (event.value.getMonth() + 1) + '.' + event.value.getFullYear()
      this.selectDate = event.value;
    }
  }

  // Ограничение ввода: только цифры и точки, не больше 10 символов
  restrictInput(event: KeyboardEvent) {
    const input = event.target as HTMLInputElement;

    // Разрешаем только цифры (0-9), точку и Backspace
    if (!/[0-9]/.test(event.key) && !['Backspace', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      return;
    }

    // Запрещаем ввод, если уже 10 символов
    if (input.value.length >= 10 && !['Backspace', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
    }

    // Запрещаем ввод точки, если предыдущий символ - тоже точка
    if (event.key === '.' && input.value.endsWith('.')) {
      event.preventDefault();
    }
  }

  checkValidYear(year: number): boolean {
    return (year < (new Date().getFullYear() - 7) || year > new Date().getFullYear())
  }

  inputProcess(input: HTMLInputElement, saveDate: string): string {
    let value = input.value
    let cursorPosition = input.selectionStart
    if (cursorPosition === null || cursorPosition === undefined) {
      cursorPosition = value.length;
    }
    const checkPartDate = value.split('.')
    // Ограничение на количество символов в дне, месяце и год
    if (checkPartDate.length === 3) {
      if ((checkPartDate[0].length > 2) ||
        (checkPartDate[1].length > 2) ||
        (checkPartDate[2].length > 4)) {
        value = saveDate;
      }
    }
    // Проверяем, не пытается ли пользователь удалить точку
    // Если курсор находится на символе точки, и точка должна быть сохранена — запрещаем удаление
    if (saveDate[cursorPosition] === '.' && value.length < saveDate.length) {
      value = saveDate;
    }

    if (saveDate[cursorPosition] === '.' && checkPartDate.length !== 3) {
      value = saveDate;
    }
    const formattedValue = this.addToDotToDate(value)
    // Разница в длине между предыдущим и новым значением
    const diff = formattedValue.length - value.length;
    const newCursorPosition = (cursorPosition !== null && cursorPosition !== undefined ? cursorPosition : 0) + diff;
    setTimeout(() => {input.setSelectionRange(newCursorPosition, newCursorPosition)}, 0)
    return formattedValue
  }

  clearDate(event: Event) {
    this.clearClicked = !this.clearClicked;
    this.selectDate = null;
    this.saveDate = '';
    this.isInvalid.setValue('')
    this.isInvalid.setErrors(null);
    event.stopPropagation();
  }

  // Завершение ввода (например, при потере фокуса)
  completeDate() {
    const input = (event.target as HTMLInputElement);
    const partsDate = this.saveDate.split('.');

    const fixed = this.fixDate(partsDate);
    const { dayNumber, monthNumber, yearNumber, dateString } = fixed;

    if (!this.checkValidYear(yearNumber)) {
      this.selectDate = new Date(yearNumber, monthNumber - 1, dayNumber);
      this.isInvalid.setErrors(null)
    } else {
      this.isInvalid.setErrors({'invalidDate': true })
      this.errorMes = 'Год некорректный'
    }
    this.saveDate = dateString
    input.value = dateString
  }

  openCalendar(): void {
    // Сигнализируем что ввод даты осуществляем через календарь
    this.isManualInput = false;
  }

  fixDate(date: string[]): { dayNumber: number, monthNumber: number, yearNumber: number, dateString: string } {
    const day = date[0] || '';
    const month = date[1] || '';
    const year = date[2] || '';

    // Если год не введён, ставим текущий
    const yearNumber = year.length !== 0 ? parseInt(year, 10) : new Date().getFullYear();
    let monthNumber = month.length !== 0 && month !== '0' && month !== '00' ? parseInt(month, 10) : new Date().getMonth() + 1;
    monthNumber = monthNumber > 12 ? 12 : monthNumber;

    // Проверяем чтобы день был в пределе данного месяца
    const maxDaysInMonth = new Date(yearNumber, monthNumber, 0).getDate(); // Количество дней в месяце
    const dayNumber = day.length !== 0 && day !== '0' && day !== '00'
      ? Math.min(parseInt(day, 10), maxDaysInMonth)
      : new Date().getDate();

    const dateString = this.converToString(dayNumber, monthNumber, yearNumber);
    return { dayNumber, monthNumber, yearNumber, dateString };
  }

  padStartCustom(str: string, targetLength: number, padChar: string): string {
    const padding = padChar.repeat(Math.max(0, targetLength - str.length));
    return padding + str;
  }

  converToString (day: number, month: number, year: number): string {
    let dayString = day.toString()
    if (dayString.length === 1) {
      dayString = this.padStartCustom(dayString, 2, '0');
    }

    let monthString = month.toString()
    if (monthString.length === 1) {
      monthString = this.padStartCustom(monthString, 2, '0');
    }

    let yearString = year.toString()
    if (yearString.length < 4) {
      yearString = this.padStartCustom(yearString, 4, '0');
    }
    return dayString + '.' + monthString + '.' + yearString
  }
}
