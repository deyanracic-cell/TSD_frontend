import { Component, Input, OnInit } from '@angular/core';
import { SelectionModel } from '@angular/cdk/collections';
import { IRevaluationRack, IRevaluationSite, IRevaluationWare } from '../../../models/revaluation-wares';
import { PrintPriceTagStoreService } from '../../../stores/print-price-tag-store.service';
import { MatDialog } from '@angular/material';
import { ITemplate } from '../../../models/template';
import { NumericInputModalComponent } from '../../common/numeric-input-modal/numeric-input-modal.component';
import { filter, switchMap, tap } from 'rxjs/operators';
import { PrintPriceTagService } from '../../../services/print-price-tag.service';
import { FormTemplatesService } from 'app/modules/print-price-tag/services/form-templates.service';

@Component({
  selector: 'app-sites',
  templateUrl: './sites.component.html',
  styleUrls: ['./sites.component.scss']
})
export class SitesComponent implements OnInit {

  @Input() selectionRacks: SelectionModel<IRevaluationRack> = new SelectionModel<IRevaluationRack>(true);
  @Input() selectionSites: SelectionModel<IRevaluationSite> = new SelectionModel<IRevaluationSite>(true);
  @Input() selectionWares: SelectionModel<IRevaluationWare> = new SelectionModel<IRevaluationWare>(true);
  opened = {};

  constructor(public store: PrintPriceTagStoreService,
              private dialog: MatDialog,
              private service: PrintPriceTagService,
              private formTemplatesService: FormTemplatesService) {
  }
  numberSelcetedPriceTag: number = 0

  ngOnInit() {
  }

  masterToggleAll() {
    if (this.isAllSelected()) {
      this.selectionRacks.clear();
      this.selectionSites.clear();
      this.selectionWares.clear();
    } else {
      this.selectionRacks.select(...this.store.RevaluationWares.filteredSite);
      this.selectionSites.select(...this.store.RevaluationWares.filteredSite.reduce(
        (acc, r) => [...acc, ...r.sites], []
      ));
      this.selectionWares.select(...this.store.RevaluationWares.filteredSite.reduce(
        (acc0, r) => [...acc0, ...r.sites.reduce(
          (acc1, w) => [...acc1, ...w.data], []
        )], []
      ));
    }
  }

  isAllSelected(): boolean {
    let result = true;
    this.store.RevaluationWares.filteredSite.forEach(r => {
      r.sites.forEach(s => {
        result = result && s.data.length && s.data.every(w => result && this.selectionWares.isSelected(w))
      });
    });
    return result;
  }

  isOneSelected(): boolean {
    let result = false;
    this.store.RevaluationWares.filteredSite.forEach(r => {
      r.sites.find(s => {
        if (s.data.some(w => this.selectionWares.isSelected(w))) {
          result = true;
          return true;
        }
      })
    });
    return result;
  }


  


  masterToggleRack(rack: IRevaluationRack) {
    this.selectionRacks.toggle(rack);
    if (this.selectionRacks.isSelected(rack)) {
      this.selectionSites.select(...rack.sites);
    } else {
      this.selectionSites.deselect(...rack.sites);
    }
    this.isAllWaresInRackSelected(rack)
      ? this.selectionWares.deselect(...rack.sites.reduce((acc, s) => [...acc, ...s.data], []))
      : this.selectionWares.select(...rack.sites.reduce((acc, s) => [...acc, ...s.data], []));
  }

  isAllWaresInRackSelected(rack: IRevaluationRack): boolean {
    let result = true;
    if (rack.sites && rack.sites.length) {
      rack.sites.forEach(s => {
        s.data.forEach(w => {
          result = result && this.selectionWares.isSelected(w)
        });
      });
      return result;
    }
  }

  isOneWareInRackSelected(rack: IRevaluationRack): boolean {
    let result = true;
    if (rack && rack.sites) {
      rack.sites.forEach(
        s => result = result && s.data.some(ware => this.selectionWares.isSelected(ware))
      )
    }
    return result;
  }

  masterToggleSite(site: IRevaluationSite) {
    this.selectionSites.select(site);

    this.isAllWaresInSiteSelected(site) ? this.selectionWares.deselect(...site.data)
      : this.selectionWares.select(...site.data);
  }

  isAllWaresInSiteSelected(site: IRevaluationSite): boolean {
    return site.data.every(w => this.selectionWares.isSelected(w))
  }

  isOneWareInSiteSelected(site: IRevaluationSite): boolean {
    return site.data.some(w => this.selectionWares.isSelected(w))
  }

  toggleWare(checkbox) {
    this.selectionWares.toggle(checkbox.source.value);
  }

  loadPortion() {
    this.store.prepareSitesRevaluationWares(this.store.RevaluationWares.action).pipe(
      tap(racks => {
        const sitesDict = {};
        const racksDict = this.store.RevaluationWares.filteredSite.reduce((acc, rack) => {
          acc[rack.rackName] = rack;
          rack.sites.forEach(site => {
            sitesDict[site.siteName] = site;
          });
          return acc;
        }, {});
        setTimeout(() => {
          this.selectionRacks.selected.forEach(rack => {
            if (racksDict[rack.rackName]) {
              this.selectionSites.select(...racksDict[rack.rackName].sites);
            }
          });
          this.selectionSites.selected.forEach(site => {
            if (sitesDict[site.siteName]) {
              this.selectionWares.select(...sitesDict[site.siteName].data);
            }
          });
        });
      })
    ).subscribe()
  }


  openNumericInput(ware: IRevaluationWare, template: ITemplate) {
    const dialogRef = this.dialog.open(NumericInputModalComponent, {
      data: this.selectionWares.selected.find((w) => w.wares.code === ware.wares.code) ?
      this.selectionWares.selected.length : this.selectionWares.selected.length + 1,
      minWidth: '100vw'
    });

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        tap(res => {
          this.numberSelcetedPriceTag = res
        }),
        switchMap(() => {
          return this.service.AttachTemplates({
            userid: this.store.getUserId(),
            tasks: this.formTemplatesService.formTask(ware, template, this.selectionWares.selected, this.numberSelcetedPriceTag)
          }, this.store.futuretasks)
        }),
        tap(() => {
          template.quantity = this.numberSelcetedPriceTag
          this.formTemplatesService.setQuantityForSelectedWares(template, this.numberSelcetedPriceTag, this.selectionWares.selected)
          this.numberSelcetedPriceTag = 0
        })
      )
      .subscribe()
  }

}
