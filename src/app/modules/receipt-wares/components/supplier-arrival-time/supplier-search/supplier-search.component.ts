import {Component, EventEmitter, HostListener, Input, OnInit, Output} from '@angular/core';
import * as _ from "lodash";
import {InputService} from "../../../../shared/services/input.service";

@Component({
  selector: 'app-supplier-search',
  templateUrl: './supplier-search.component.html',
  styleUrls: ['./supplier-search.component.css']
})
export class SupplierSearchComponent implements OnInit {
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
  public debouncedSearch = _.debounce(params => this.search(), 700);

  @HostListener('document:photoBarcodeEvent', ['$event'])
  onPhotoBarcode(event: any) {
    if (!this.isHided()) {
      this.changeOn.emit({
        value: event.detail
      });
    }
  }

  private isHided(): boolean {
    const findArray: HTMLCollectionOf<Element> = document.getElementsByTagName('app-suppliers-search');

    if (findArray.length > 0) {
      for (let idx = 0; idx < findArray.length; idx++) {
        if (findArray[idx]['hidden'] === true) {
          return true;
        }
      }
    }
    return false;
  }

  constructor(private inputService: InputService) {
  }

  public ngOnInit(): void {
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
    } catch (err) {
    }
  }

  public ngOnDestroy() {
    this.inputService.unsubscribe();
  }

  public handleInput(event: KeyboardEvent): void {
    if (this._isWriting === false) {
      this._buffer = '';
    }

    if (this._isWriting) {
      event.preventDefault();
    }

    if (event.keyCode === 33 ||
      (event.keyCode === 49 && event.shiftKey) ||
      (event.key === '!' && event.shiftKey)) {
      this._isWriting = true;
      this.isScanner = true;
    } else if (this._isWriting === true && event.keyCode !== 13) {
      this._buffer += String.fromCharCode(event.keyCode);
    } else if (event.keyCode === 13 && this._buffer.length > 0) {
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

  clearSearch() {
    this._barcodeValue = '';
  }

  // вызов окна с фотоаппаратом
  scanBarcode(): void {
    try {
      this.clearSearch();
      window['Android'].executeMethod('scanBarcode', 'scanCallback', '', '');
    } catch (e) {
    }
  }

  search(): void {
    this.changeOn.emit({
      value: this._barcodeValue
    });
  };

  onKeyup(event) {
    this.debouncedSearch(event);
  }
}
