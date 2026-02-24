import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import { ArtManDataService } from '../../services/art-man-data.service';
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-article-input',
  templateUrl: './article-input.component.html',
  styleUrls: ['./article-input.component.css']
})
export class ArticleInputComponent implements OnInit {
  @Output() insertedData = new EventEmitter();
  public barcode: string;
  public placeholder: string;

  constructor(public _art_man_data: ArtManDataService,
              public route: ActivatedRoute
  ) { }

  ngOnInit() {
    // if (this.route.component['name'] === 'ArticleListComponent') {
    //   this.placeholder = 'Отсканируйте ШК товара'
    // } else if (this.route.component['name'] === 'ManageArticleComponent') {
    //   this.placeholder = 'Отсканируйте ШК ценника'
    // }
    if (this.route.url['value'].length > 0) {
      let url = this.route.url['value'][0]['path'];
      if (url === 'main' || url === '') {
        this.placeholder = 'Отсканируйте ШК товара'
      } else if (url === 'manage') {
        this.placeholder = 'Отсканируйте ШК ценника'
      }
    } else {
       this.placeholder = 'Отсканируйте ШК товара'
    }
  }

  clickEnter(key) {
     if (key['keyCode'] === 13 && this.barcode !== '') {
      this.emitterLaunch('entered')
    }
  }

  public emitterLaunch (value) {
    this.insertedData.emit(value)
  }
  public inputModel() {
    return this._art_man_data.barcode
  }

}
