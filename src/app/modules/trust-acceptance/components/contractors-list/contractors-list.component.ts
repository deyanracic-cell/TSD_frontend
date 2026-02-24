import { Component, OnInit, ViewChild } from '@angular/core';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { GetPartnersListService } from '../../services/get-partners-list.service';
import { StorageService } from '../../services/storage.service';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import {ActivatedRoute, Router} from "@angular/router";

@Component({
  selector: 'app-contractors-list',
  templateUrl: './contractors-list.component.html',
  styleUrls: ['./contractors-list.component.css']
})
export class ContractorsListComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  public load: boolean;
  public partners: Array<Object>;
  public filterVal: any = {
    'name': ''
  };

  constructor(private _requestBlockScreenService: RequestBlockScreenService,
              private _getPartners: GetPartnersListService,
              public _storageService: StorageService,
              private _systemMesService: SystemMessageService,
              private router: Router,
              private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.prepareParams()
  }

  private prepareParams() {
    this.load = true;
    this.rbs.setDownloadScreen();
    this.getPartnersList();
  }

  private getPartnersList() {
    this._getPartners.get()
      .subscribe((res: any) => {
      if (!res.error) {
        this.partners = res['partners'];
        this.finish();
      } else {
        this.finish(res.mes)
      }
      },(err: any) => this.finish(err))
  }
  public pickPartner (partner) {
    this.router.navigate(['documents'], {relativeTo: this.route.parent})
  }

  private finish(mes = '') {
    if (mes) {
      this._systemMesService.systemErrorMessage = mes
    }
    this.load = false;
    this.rbs.finalScreen();
  }

}
