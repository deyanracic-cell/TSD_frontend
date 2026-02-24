import { Component, OnInit, QueryList, TemplateRef, ViewChild, ViewChildren } from '@angular/core';
import { IshopZoneManagementStore } from '../../store/ishop-zone-management.store';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { from, Observable, throwError } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-ishop-zone-management-racks',
  templateUrl: './ishop-zone-management-racks.component.html',
  styleUrls: ['./ishop-zone-management-racks.component.css']
})
export class IshopZoneManagementRacksComponent implements OnInit {

  zones: IshopZoneManagementZoneModel[];
  @ViewChild('addElementForm') addRackForm: TemplateRef<any>;
  @ViewChild('confirmForm') confirmForm: TemplateRef<any>;
  @ViewChildren('rackElement') rackListElements: QueryList<CdkDragDrop<IshopZoneManagementZoneModel, IshopZoneManagementZoneModel>>;
  private dialogRef: MatDialogRef<any>;

  constructor(
    private store: IshopZoneManagementStore,
    private dialog: MatDialog,
  ) { }

  ngOnInit() {
    this.zones = this.store.zones;
  }

  addZone(zone?: IshopZoneManagementZoneModel): void {
    this.dialogRef = this.dialog.open(this.addRackForm, {
      data: {
        header: 'Зона',
        model: zone,
        submitter$: (form) => from(this.store.postZone({
          name: form['name'],
          code: form['code'],
          priority: zone ? zone.priority : (this.zones.length + 1),
          racks: zone ? zone.racks : [],
          segments: zone ? zone.segments : [],
          ...(form['id'] ? {id: form['id']} : {}),
        })).pipe(
          tap(() => this.dialogClose()),
        ),
      }
    });
    this.dialogRef.afterClosed().subscribe(() => this.zones = this.store.zones);
  }

  deleteZone(zone: IshopZoneManagementZoneModel): void {
    const dialog = this.dialog.open(this.confirmForm, {data: {zone}});
    dialog.afterClosed().subscribe(answer => answer && this.store.deleteZone(zone).then(() => this.zones = this.store.zones));
  }

  addElement(zone: IshopZoneManagementZoneModel, type: 'racks'|'segments' = 'racks'): void {
    this.dialogRef = this.dialog.open(this.addRackForm, {
      data: {
        submitter$: this.adder$(zone, type).bind(this),
        header: type === 'racks' ? 'Стеллаж' : 'Сегмент',
      },
    });
  }

  deleteElement(zone: IshopZoneManagementZoneModel, index: number, type: 'racks'|'segments' = 'racks'): void {
    const dialog = this.dialog.open(this.confirmForm, {data: {rack: zone[type][index]}});
    dialog.afterClosed().subscribe(answer => {
      if (answer) {
        zone[type].splice(index, 1);
        this.store.postZone(zone).then();
      }
    })
  }

  drop(event: CdkDragDrop<IshopZoneManagementZoneElementModel[]>, zone: IshopZoneManagementZoneModel, type: 'racks'|'segments' = 'racks') {
    if (event.previousContainer === event.container && event.previousIndex !== event.currentIndex) {
      moveItemInArray(zone[type], event.previousIndex, event.currentIndex);
      this.store.postZone(zone).then();
    } else {
      console.log(event);
    }
  }

  dropZone(event: CdkDragDrop<IshopZoneManagementZoneModel[]>) {
    if (event.previousIndex !== event.currentIndex) {
      moveItemInArray(this.zones, event.previousIndex, event.currentIndex);
      this.store.postZonesPriority(this.zones).then(() => this.zones = this.store.zones);
    }
  }

  private adder$(zone: IshopZoneManagementZoneModel, type: 'racks'|'segments' = 'racks'): (form) => Observable<any> {
    return (form) => {
      const editedZone = {...zone, [type]: [...zone[type]]};
      const el = this.zones.find(z => !!z.racks.find(r => r.code === form['code']));
      if (type === 'segments' || !el) {
        const element: IshopZoneManagementZoneElementModel = {
          name: form['name'],
          code: form['code'],
        };
        editedZone[type].push(element);
      } else {
        return throwError({error: true, message: 'Стеллаж в другой зоне'});
      }
      return from(this.store.postZone(editedZone)).pipe(tap(data => {
        this.dialogClose(data)
      }));
    };
  }

  private dialogClose(result?: any): void {
    if (this.dialogRef) {
      this.dialogRef.close(result);
      this.dialogRef = null;
    }
  }
}
