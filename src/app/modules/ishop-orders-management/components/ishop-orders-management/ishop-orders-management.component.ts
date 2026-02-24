import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { IshopOrdersManagementService } from '../../services/ishop-orders-management.service';
import { finalize } from 'rxjs/operators';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { MatDialog } from '@angular/material/dialog';

@ComponentHandlers()
@Component({
  selector: 'app-ishop-orders-management',
  templateUrl: './ishop-orders-management.component.html',
  styleUrls: ['./ishop-orders-management.component.scss']
})
export class IshopOrdersManagementComponent implements OnInit {

  @ViewChild('confirmDeletePickingDialog')
  confirmDeletePickingDialog: TemplateRef<any>;

  private handleMessage: MessageHandler;
  orders: Object[];
  orderExpand = {};
  filters = [];
  trClassOrder = (status: string) => ({
    'custom-mat-background-warn': status === 'Не взят',
    'custom-mat-background-accent': status === 'Отобран',
    'custom-mat-background-yellow': status === 'В работе',
  });
  trClassPicking = (active: boolean) => ({
    'custom-mat-background-accent': !active,
    'custom-mat-background-yellow': active,
  });

  constructor(
    private rbs: RequestBlockScreenService,
    private service: IshopOrdersManagementService,
    private dialog: MatDialog,
  ) { }

  ngOnInit() {
    this.getOrders();
    this.filters = ['Не взят', 'В работе', 'Отобран'];
  }

  getOrders() {
    this.rbs.setDownloadScreen();
    this.service.getOrders().pipe(
      finalize(() => this.rbs.finalScreen()),
    ).subscribe(
      orders => {
        this.orders = orders.map(order => {
          // const zones = order['zones'].reduce((acc, zone) => ({...acc, [zone.id]: zone}), {});
          // order['freeZonesCount'] = order['pickings'].reduce((acc, picking) => {
          //   return acc + picking['zones'].reduce((zAcc, zone) => order['zones'][zone.id] ? zAcc : ++zAcc, 0);
          // }, 0);
          order['zonesCount'] = Object.keys(order['zones']).length - (+!!order['zones']['']);
          order['freeZonesCount'] = order['zonesCount'] -
            order['pickings'].reduce((acc, picking) => {
              if (!picking['zonesTotal']) {
                picking['zonesTotal'] = {
                  'count': 0,
                  'picked': 0,
                  'absent': 0,
                  'replaced': 0,
                };
              }
              picking['zones'].forEach(zone => {
                picking['zonesTotal']['count'] += order['zones'][zone['id']]['count'];
                picking['zonesTotal']['picked'] += order['zones'][zone['id']]['picked'];
                picking['zonesTotal']['absent'] += order['zones'][zone['id']]['absent'];
                picking['zonesTotal']['replaced'] += order['zones'][zone['id']]['replaced'];
              });
              return picking['zones'].length + acc;
            }, 0);
          if (!order['pickings'] || !order['pickings'].length) {
            order['status'] = 'Не взят';
          } else if (order['complete']) {
            order['status'] = 'Отобран';
          }
          order['status'] = 'В работе';
          return order;
        });
      },
      err => this.handleMessage(err),
    );
  }

  expandOrder(order) {
    this.orderExpand[order['order_id']] = !this.orderExpand[order['order_id']];
  }

  deletePicking(picking) {
    const dialog = this.dialog.open(this.confirmDeletePickingDialog);
    dialog.afterClosed().subscribe(ans => {
      if (ans) {
        this.rbs.setDownloadScreen();
        this.service.deletePicking(picking['id'])
          .pipe(finalize(() => this.rbs.finalScreen()))
          .subscribe(
            () => this.getOrders(),
            err => this.handleMessage(err),
          );
      }
    });
  }

  inArray(v, arr: any[]): boolean {
    return arr.some(a => a === v);
  }
}
