import { Location } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-back',
  templateUrl: './back.component.html',
  styleUrls: ['./back.component.css']
})
export class BackComponent implements OnInit {

  @Input() color = 'text-primary'

  // Стиль кнопки возврата или текст
  @Input() icon = "fa fa-arrow-alt-left";

  // Размер иконки или текста.
  @Input() size = 32;

  // Маршрут возврата, если не задан то предыдущая страница.
  @Input() route = '';

  constructor(
    private location: Location,
    private router: Router
  ) { }

  ngOnInit() {
  }

  get class(): string {
    return `${this.icon} text-primary`
  }

  public isIcon(): boolean {
    return this.icon.startsWith('fa ');
  }

  public goBack() {
    if (!this.route) {
      this.location.back();
    } else {
      this.router.navigate([this.route]);
    }
  }
}
