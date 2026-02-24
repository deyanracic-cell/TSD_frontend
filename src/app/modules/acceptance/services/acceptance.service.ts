import { Injectable } from '@angular/core';

@Injectable()
/**
 * Класс для работы компоненты Свободных паллет.
 */
export class AcceptanceService {
    private _palletBarcode: string;
    private _waresSet: Array<any>;
    private _quantity: number;
    private _palletSite: string;

    constructor() {
        this.clean();
    }

    get palletSite(): string {
      return this._palletSite;
    }
    set palletSite(value: string) {
      this._palletSite = value;
    }

    get palletBarcode(): string {
        return this._palletBarcode;
    }
    set palletBarcode(value: string) {
        this._palletBarcode = value;
    }

    get quantity(): number {
        return this._quantity;
    }
    set quantity(value: number) {
        this._quantity = value;
    }

    static get scanPalletMsg(): string {
        return 'Отсканируйте штрихкод паллеты';
    }
    static get scanWaresMsg(): string {
        return 'Отсканируйте штрихкод товара';
    }
    get waresSet(): Array<any> {
        return this._waresSet;
    }

  /**
   * Метод добавляет позицию в список всех позиций.
   * @param wares - позиция для добавления
   */
  public addToWaresSet(wares: any): void {
        for(let item of this._waresSet) {
            if (item.wcode === wares.wcode) {
                item.quantity += wares.quantity;
                return;
            }
        }

        this._waresSet.push(wares);
    }

  /**
   * Метод удаляет позицию из списка товаров. Если прошло успешно, то возращает true, в противном случае
   * возвращает false.
   * @param wares - позиция для удаления
   * @returns {boolean}
   */
    public removeFromWaresSet(wares: any): boolean {
      for(let idx in this.waresSet) {
        if (this.waresSet[idx] === wares) {
          this.waresSet.splice(parseInt(idx, 10), 1);
          return true;
        }
      }

      return false;
    }

  /**
   * Обнуление данных сервиса.
   */
  public clean(): void {
        this._waresSet = [];
        this._palletBarcode = '';
        this._quantity = 0;
    }
}
