import {Component, HostListener, OnInit} from '@angular/core';
import { ArtManDataService } from '../../services/art-man-data.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { BuyerInfoService } from '../../../shared/services/buyer-info.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-article-list',
  templateUrl: './article-list.component.html',
  styleUrls: ['./article-list.component.css']
})
export class ArticleListComponent implements OnInit {
  public article_data: Array<any>;
  public shelfNumb: number;
  public shelfToDo: number;
  public articleToDo: number;
  public _barcode: string;

  @HostListener('document:photoBarcodeEvent', ['$event'])
    onPhotoBarcode(event: any) {
    this._art_man_data.barcode = event['detail'];
    this.scanBarcode();
  }
  constructor(private _art_man_data: ArtManDataService,
              private _buyer_info: BuyerInfoService,
              private _system_mes_service: SystemMessageService,
              private route: ActivatedRoute,
              private router: Router
  ) { }

  ngOnInit() {
    this.prepareParams()
  }

  private prepareParams() {
    this.shelfNumb = 0;
    this.shelfToDo = 0;
    this.articleToDo = 0;
    this.article_data = [
      {
        'shelf': 'Стеллаж A-1, Сторона А: 25',
        'data': [
          {'waresname': 'Чай Хейлис Шотландский завтрак, 30 пак (254112)', 'place': 'А-01-01А-11'},
          {'waresname': 'Чай Твинстер, 30 пак (252172)', 'place': 'А-01-02А-11'},
          {'waresname': 'Фито-чай Купава, черн (252172)', 'place': 'А-01-02А-11'}
        ]
      },
      {
        'shelf': 'Стеллаж А-2, Сторона В: 15',
        'data': [
          {'waresname': 'Чай Хейлис Шотландский завтрак, 30 пак (254112)', 'place': 'А-01-01А-11'},
          {'waresname': 'Чай Твинстер, 30 пак (252172)', 'place': 'А-01-02А-11'},
          {'waresname': 'Фито-чай Купава, черн (252172)', 'place': 'А-01-02А-11'}
        ]
      }
    ];
    this.article_data.forEach(function (value) {
      value['data'].sort(function (a, b) {
        let first = parseInt(a['place'].split('-')[2]);
        let second = parseInt(b['place'].split('-')[2]);
        if (first > second) {
          return 1
        } else if (first < second) {
          return -1
        } else {
          return 0
        }
      })
    })
  }
  private scanBarcode() {
    this._buyer_info.getBuyerInfo(this._art_man_data.barcode)
      .subscribe( (res: any) => {
        if (res['data'].length === 0) {
          this._system_mes_service.systemErrorMessage = 'Не нашлось товара с данным штрих-кодом';
          this._art_man_data.barcode = '';
        } else {
          this._art_man_data._artData = res['data'][0];
          this.router.navigate(['manage'], {relativeTo: this.route.parent})
        }
      },
      (err: any) => {
        this._system_mes_service.systemErrorMessage = err;
      })
  }

  private launchCamera() {
    let self = this;
     try {
      window['Android'].executeMethod('scanBarcode', 'scanCallback', '', '');
    } catch (e) {}
  }

  public barcodeIsEntered(val) {
    if (val === 'clear') {
      this._art_man_data.barcode = ''
    } else if (val === 'startCamera') {
      this.launchCamera()
    } else if (val === 'entered') {
      this.scanBarcode()
    }
  }

  public shelfClicked(ind) {
    if (this.shelfNumb === ind) {
      this.shelfNumb = -1
    } else {
      this.shelfNumb = ind;
    }
  }
  public clickOnArt(art) {
    this._art_man_data._artData = art;
    this.router.navigate(['manage'], {relativeTo: this.route.parent, queryParams: {'empty': true}})
  }
  // public temporaryClick() {
  //   this.router.navigate(['manage'], {relativeTo: this.route.parent})
  // }
}
