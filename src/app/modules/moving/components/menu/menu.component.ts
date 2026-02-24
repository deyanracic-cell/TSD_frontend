import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { MatDialog } from "@angular/material/dialog";
import { filter } from "rxjs/operators";
import { ConfirmModalComponent } from "../common/confirm-modal/confirm-modal.component";

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss']
})
export class MenuComponent implements OnInit {

  constructor(private router: Router,
              private route: ActivatedRoute,
              private dialog: MatDialog) {
  }

  ngOnInit() {
  }

  navigate(path: string): void {
    const dialogRef = this.dialog.open(ConfirmModalComponent, {
      data: {
        message: path === 'hm-hm-production' ? 'Начать задание "ГМ-ГМ (продукция)"' :
          path === 'hm-hm-ware' ? 'Начать задание "ГМ-ГМ" (товар, сырьё)' : '',
        submit: 'Начать',
        cancel: 'Отмена'
      }
    })

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res)
      )
      .subscribe(() => {
        this.router.navigate([path], { relativeTo: this.route.parent });
      })
  }

}
