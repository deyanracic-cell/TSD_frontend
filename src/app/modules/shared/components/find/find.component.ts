import {Component, OnInit, OnDestroy, Output, EventEmitter, HostListener, Input} from '@angular/core';
import {InputService} from "../../services/input.service"
import { removeLeadingGS1Char } from 'app/helpers/utils';

@Component({
  selector: 'find',
  templateUrl: './find.component.html',
})
export class FindComponent implements OnInit, OnDestroy {
  @Output()
  changeOn = new EventEmitter();
  @Input('_placeholder') _placeholder: string;
  @Input('_noMarginBottom') _noMarginBottom: boolean;
  @Input('hidden') hidden: boolean = false;
  @Input('onScan') onScan: Function; // Обработчик значения из сканера

  _barcodeValue: any = {};
  private _model = 'TC700H';
  private _isWriting: boolean;
  private _buffer: string;
  private isScanner: boolean;

  // Обработчик события вставки из буфера обмена Clipboard, которые генерирует ТСД.
  private useClipboard = true
  private onPaste: any;

  @HostListener('document:photoBarcodeEvent', ['$event'])
  onPhotoBarcode(event: any) {
    if (!this.isHided()) {
      this.changeOn.emit({
        value: removeLeadingGS1Char(event.detail.trimLeft())
      });
    }
  }

  private isHided(): boolean {
    const findArray: HTMLCollectionOf<Element> = document.getElementsByTagName('find');

    if (findArray.length > 0) {
      for (let idx = 0; idx < findArray.length; idx++) {
        if (findArray[idx]['hidden'] === true) {
          return true;
        }
      }
    }

    return false;
  }

  constructor(private inputService: InputService) {}

  public ngOnInit (): void {
    this.clearSearch();

    if (this.onScan) {
      this.inputService.subscribe(this.onScan);
    }

    this._isWriting = false;
    this._buffer = '';
    try {
      const model: string = /Android [\d.]*;\s*(.*)Build/.exec(navigator.userAgent)[1].replace(' ', '');
      if (model === this._model) {
        document.getElementById('findBarcodeValue').focus();
      }
    } catch (err) {}

    this.setClipboardCallback()
  }

  /**
   * Устанавливает прослушку документа на вставку данных, для отлова события ClipboardPaste,
   * которые генерирует ТСД в режиме работы сканера ШК "Clipboard".
   */
  setClipboardCallback() {
    // TODO: перенастроить использование режима Clipboard на env
    if (!this.useClipboard) return

    // Обработчих создается через замыкание, для сохранения контекста текущего компонента в котором находится this.changeOn.
    this.onPaste = (event: ClipboardEvent) => {
      // Пропускаем вставку в элементы ввода.
      if (["input", "text", "number"].indexOf((<any>document.activeElement).type) > -1) {
        return;
      }

      const clipboardText = event.clipboardData.getData('text');
      if (clipboardText.slice(0, 1) === '!') {
        event.preventDefault()
        this.changeOn.emit({
          value: clipboardText.slice(1)
        });
      }
    }

    document.addEventListener('paste', this.onPaste);
  }

  public ngOnDestroy() {
    this.inputService.unsubscribe();

    if (this.onPaste) {
      document.removeEventListener('paste', this.onPaste);
    }
  }

  public handleInput(event: KeyboardEvent): void {
    if (this._isWriting === false) {
      this._buffer = '';
    }

    if (this._isWriting) {
      event.preventDefault();
    }

    if ( event.keyCode === 33 ||
        (event.keyCode === 49 && event.shiftKey) ||
        (event.key === '!' && event.shiftKey) ) {
      this._isWriting = true;
      this.isScanner = true;
    }
    else if (this._isWriting === true && event.keyCode !== 13) {
      this._buffer += String.fromCharCode(event.keyCode);
    }
    else if (event.keyCode === 13 && this._buffer.length > 0) {
      this._isWriting = false;
      this.changeOn.emit({
        value: this._buffer
      });
    }
  }

  onKeyPress(event: any) {
    if (event.keyCode === 13) {
      if (this._barcodeValue[0] === '!') {
        this._barcodeValue = this._barcodeValue.substring(1);
      }

      this.changeOn.emit({
        value: this._barcodeValue
      });
      this._barcodeValue = '';
    }
  }

  clearSearch () {
    this._barcodeValue = '';
  }

  // вызов окна с фотоаппаратом
  scanBarcode(): void {
    try {
      this.clearSearch();
      window['Android'].executeMethod('scanBarcode', 'scanCallback', '', '');
    } catch (e) {}
  }

  search(): void {
    this.changeOn.emit({
      value: this._barcodeValue
    });
    this._barcodeValue = '';
  }
}
