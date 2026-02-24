import {Component, HostListener, OnInit} from '@angular/core';
import { ArtManDataService } from '../../services/art-man-data.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-manage-article',
  templateUrl: './manage-article.component.html',
  styleUrls: ['./manage-article.component.css']
})
export class ManageArticleComponent implements OnInit {
  public load: boolean;
  public checkPos: boolean = false;
  public checkArt: boolean = false;
  public dateProd: string;
  public amount: string;
  public scannedArt: string;
  public unChangeble: boolean = false;

   @HostListener('document:photoBarcodeEvent', ['$event'])
    onPhotoBarcode(event: any) {
    this._art_man_data._artcode = event['detail'];
    this.scanArt();
  }

  constructor(private _art_man_data: ArtManDataService,
              private route: ActivatedRoute,
              private router: Router
  ) { }

  ngOnInit() {
     this.route.queryParams
       .subscribe((res: any) => {
       if (res['empty']) {
         this.checkPos = true;
         this.checkArt = true;
         this.unChangeble = true;
       }
     });
    this.load = true;
    this.prepareParams()
  }

  private prepareParams() {
    this.load = false;
    if (!this._art_man_data._artData) {
      this._art_man_data._artData = [];
    }
  }

  public checkerClick(a) {
     if (!this.unChangeble) {
       if (a === 'position') {
         this.checkPos = !this.checkPos
       } else if (a === 'article') {
         this.checkArt = !this.checkArt
       }
     } else if (this.unChangeble) {
       this.checkArt = true;
       this.checkPos = true;
     }
  }
  public positionsClicked(val) {
    this.amount = val;
  }
  private launchScan() {
    let self = this;
     try {
      window['Android'].executeMethod('scanArt', 'scanCallback', '', '');
    } catch (e) {console.log('Android не дуступен')}
  }
  public artIsEntered (event) {
     if (event === 'clear') {
      this._art_man_data._artcode = ''
    } else if (event === 'startCamera') {
      this.launchScan()
    } else if (event === 'entered') {
      this.scanArt()
    }
  }

  public makePicture () {
  try {
    // let apiMethodParams = JSON.stringify({
    //   uploadUrl: 'http://10.21.3.19:8080/api/uploadphoto',
    //   bodyParams: [
    //     {name: 'foo', value: 1},
    //     {name: 'bar', value: 2}
    //   ]
    // });
    //noinspection JSUnresolvedFunction
    window['Android'].executeMethod(
      'makePhoto',
     'makePhotoCallback',
      'apiMethodParams',
      '');
  } catch (e) {
    console.log('Интерфейс Android недоступен');
  }
   };

  // private makePhotoCallback = function (resultStr, params) {
  //   // костыль из-за дублирования кавычек "" из Java
  //   resultStr = resultStr.substring(1, resultStr.length -1);
  //   let result = JSON.parse(resultStr);
  //   console.log(result);
  // };


  private scanArt() {
  }

  public returnToList() {
     this.router.navigate(['main'], {relativeTo: this.route.parent})
  }

  public applyChanges() {
     this.router.navigate(['main'], {relativeTo: this.route.parent})
  }

}
