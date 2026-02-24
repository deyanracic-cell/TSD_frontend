import { Component, OnInit } from '@angular/core';

@Component({
    templateUrl: './work-with-pallet.component.html'
})
export class WorkWithPalletComponent implements OnInit {

    navLinks = [
      {path: 'scanner', label: 'Работа с паллетом'},
      {path: 'tasks', label: 'Задания'},
      {path: 'mix', label: 'MIX-паллеты'},
    ];

    constructor(
    ) {}

    public ngOnInit(): void {
    }
}
