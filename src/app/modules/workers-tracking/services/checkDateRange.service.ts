import {Injectable} from "@angular/core";
import {RestService} from "../../shared/services/rest.service";
import {UrlModels} from "../../../models/urls.model";


@Injectable()
export class CheckTimeRangeService {
  constructor() {}

  checkTimeRange(date?: any, flagSelectLimit?: string) {
    const hours: number = new Date().getHours();
    let inputDate: Date;
    // Проверяем тип переменной date
    if (date instanceof Date) {
      // Если это объект Date, используем его напрямую
      inputDate = date;
    } else if (typeof date === 'string') {
      // Преобразуем строку в объект Date
      inputDate = new Date(date.split('.').reverse().join('-'));
    } else {
      // Если это ни Date, ни строка, возвращаем false
      return false;
    }
    inputDate.setHours(0, 0, 0, 0);
    // Получаем сегодняшнюю дату (без времени)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (flagSelectLimit && flagSelectLimit === "tree") {
      return this.limitThreeDay(today, hours, inputDate)
    } else {
      return this.limitOneDay(today, hours, inputDate)
    }
  }

  limitOneDay(today: Date, hours: number, inputDate: Date): boolean {
    // Устанавливаем ограничение периода табелирования в один день
    const threeDaysAgo: Date = new Date(today);
    threeDaysAgo.setDate(today.getDate() - 1);
    return (inputDate.getTime() === today.getTime() && hours < 18) ||
      (inputDate.getTime() >= threeDaysAgo.getTime() && inputDate.getTime() <= today.getTime());
  }

  limitThreeDay(today: Date, hours: number, inputDate: Date): boolean {
    // Устанавливаем ограничение периода табелирования в три дня
    const oneDaysAgo: Date = new Date(today);
    oneDaysAgo.setDate(today.getDate() - 3);
    return (inputDate.getTime() === today.getTime() && hours < 18) ||
      (inputDate.getTime() >= oneDaysAgo.getTime() && inputDate.getTime() <= today.getTime());
  }
}
