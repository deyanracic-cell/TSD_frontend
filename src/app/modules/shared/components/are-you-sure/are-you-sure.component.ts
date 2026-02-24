import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'are-you-sure',
    templateUrl: './are-you-sure.component.html'
})
/**
* Компонент для подтверждения действия. При нажатии на "ок" эммитит событие с полями value{true|false}
 * и modificatlor: {string} - служит для разделения подтверждаемых событий в компоненте.
**/
export class AreYouSureComponent implements OnInit {
    @Output()
    event = new EventEmitter();

    _showWindow: boolean;
    public _headerText: string;
    public _bodyText: string;
    public _additionalBodyText: string;
    private _textArray: string[];
    private _modificator: string;
    private _item: Object;

    public leftButton: string
    public rightButton: string

    public ngOnInit(): void {
        this._showWindow = false;
        this._textArray = [];
        this._textArray[0] = 'Подтверждение операции';
        this._textArray[1] = 'Вы уверены?';
        this._textArray[2] = '';
        this._textArray[3] = 'default';
        this._item = {};
    }

    /**
     * Метод инициализирует поля модальной формы. Если поле нужно пропустить
     * и оставить по дефорлту, то просто ставим на место переменной ''.
     * Модификатор позволяет разделять сообщения от одного элемента
     * в одной компоненте.
     * @param header - устанавливает заголовок формы
     * @param body - устанавливает текст тела формы
     * @param additional - опционально доп сообщение в теле
     * @param modificator - опционально доп модификатор события
     * @param item объект, который мы хотим передать через подтверждение
     */
    public open(
        header:         string = this._textArray[0],
        body:           string = this._textArray[1],
        additional:     string = this._textArray[2],
        modificator:    string = this._textArray[3],
        item:           Object = {},
        leftButton?:    string,
        rightButton?:   string
    ): void {

        this.leftButton = "Подтверждение"
        this.rightButton = "Отмена"

        if (leftButton) {
            this.leftButton = leftButton
        }
        if (rightButton) {
            this.rightButton = rightButton
        }

      if (header !== '') {
          this._headerText = header;
      } else {
          this._headerText = this._textArray[0];
      }

      if (body !== '') {
          this._bodyText = body;
      } else {
          this._bodyText = this._textArray[1];
      }

      if (additional !== '') {
          this._additionalBodyText = additional;
      } else {
          this._additionalBodyText = this._textArray[2];
      }

      if (modificator !== '') {
          this._modificator = modificator;
      } else {
          this._modificator = this._textArray[3];
      }

      if (Object.keys(item).length > 0) {
          this._item = item;
      }

      this._showWindow = true;
    }

    public close(): void {
        this._showWindow = false;
    }

    public ok(): void {
      this._showWindow = false;
      this.event.emit(this.createEmit(true));
    }

    public cancel(): void {
      this._showWindow = false;
      this.event.emit(this.createEmit(false));
    }

    private createEmit(logicValue: boolean): Object {
      const emit: Object = {
          value: logicValue,
          modificator: this._modificator
      };

      if (Object.keys(this._item).length > 0) {
          emit['item'] = this._item;
      }

      return emit;
    }
}
