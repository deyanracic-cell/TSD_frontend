import {Injectable} from "@angular/core";

@Injectable()
export class CheckDateService {
  constructor() {}

  private _textErrorCheck = 'Табелирование текущего и будущих дней запрещено';

  get textErrorCheck(): any{
    return this._textErrorCheck;
  }

  public checkDate(nowTime: Date,  selectDate: { day: number; month: number; year: number }) {
    const selectedDate = new Date(selectDate.year, selectDate.month, selectDate.day);

    // "срезаем" время (оставляем только дату)
    const today = new Date(nowTime.getFullYear(), nowTime.getMonth(), nowTime.getDate());

    // возвращаем true только если выбранная дата < сегодня
    return selectedDate < today;
  }

  public dateToString(date: Date) {
    const d = date.getDate();
    const m = date.getMonth() + 1;
    const y = date.getFullYear();
    return y + (m < 10 ? "0" : "") + m + (d < 10 ? "0" : "") + d;
  }
}
