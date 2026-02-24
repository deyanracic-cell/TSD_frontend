/**
 * Created by bondarenko.s on 28.12.2016.
 */

import { Injectable } from '@angular/core';

@Injectable()
/**
 * Сервис для изменения активного направления пользователя
 */
export class DirectionsService {
  /**
   * Код активного направления
   */
  private _streamCode: string;  // может и number  ¯\_(ツ)_/¯
  /**
   * Наименование активного направления
   */
  private _streamName: string;
  /**
   * Можно ли редактировать направление
   */
  private _streamEdit: boolean;

  get streamName(): string{
      return this._streamName;
      }
  set streamName(value: string){
      this._streamName = value;
      }

  get streamCode(): string{
      if (this._streamCode) {
        return this._streamCode.trim();
      } else {
        return this._streamCode;
      }
  }
  set streamCode(value: string){
      this._streamCode = value;
      }

  get streamEdit(): boolean{
      return this._streamEdit;
    }

  set streamEdit(value: boolean){
      this._streamEdit = value;
      }
}
