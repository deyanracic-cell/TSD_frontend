import { Component, OnInit } from '@angular/core';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { finalize, map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../../helpers/hmsHandler';
import { ComponentHandlers } from '../../../../helpers/handlers';

@ComponentHandlers()
@Component({
  selector: 'app-alcohol-info',
  templateUrl: './alcohol-info.component.html',
  styleUrls: ['./alcohol-info.component.css']
})
export class AlcoholInfoComponent implements OnInit {

  ware: Object;
  private handleMessage: MessageHandler;

  constructor(
    private barcodeService: BarcodeService,
    private rbs: RequestBlockScreenService,
  ) { }

  objectView(obj: Object, prefix = ''): {name: string, value}[] {
    let result = [];
    Object.keys(obj).forEach(key => {
      if (obj[key]) {
        if (typeof obj[key] === 'object') {
          result = [...result, ...this.objectView(obj[key], prefix + key + '_')];
        } else {
          result.push({name: prefix + key, value: obj[key]});
        }
      }
    });
    return result;
  }

  ngOnInit() {
  }

  onScan(value): void {
    this.handleFind({value: value})
  }

  handleFind(event): void {
    if (event.value) {
      this.rbs.setDownloadScreen();
      this.barcodeService.identifyBarcode(event.value)
        .pipe(
          map(hmsResponseHandler),
          finalize(() => this.rbs.finalScreen())
        ).subscribe(
          res => this.ware = res,
          err => this.handleMessage(err)
        );
    }
  }
}
