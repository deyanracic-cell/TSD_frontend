import { Component, OnInit, Inject } from '@angular/core';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';

@Component({
  selector: 'app-system-message-formation',
  templateUrl: './system-message-formation.component.html',
  styleUrls: ['./system-message-formation.component.css']
})

export class SystemMessageFormationComponent implements OnInit {

  constructor(
    public snackBarRef: MatSnackBarRef<SystemMessageFormationComponent>,
    @Inject(MAT_SNACK_BAR_DATA) public data: any) { }

  dismiss() {
    this.snackBarRef.dismiss();
  }

  ngOnInit() {
  }

}
