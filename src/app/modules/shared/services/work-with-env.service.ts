import { Injectable } from '@angular/core';

@Injectable()
export class WorkWithEnvService {

  /**
   * Метод возвращает имя рабочего окружения приложения.
   * С маленькой буквы, все в нижнем регистре.
   * android
   * desktop
   * @returns {string}
   */
  public static defineEnv(): string {
    const userAgent: string = navigator.userAgent.toLowerCase();
    const isAndroid: boolean = userAgent.indexOf('android') > -1;

    if (isAndroid) {
      return 'android';
    } else {
      return 'desktop';
    }
  }
}
