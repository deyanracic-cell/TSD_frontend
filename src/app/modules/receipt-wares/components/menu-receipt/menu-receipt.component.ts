import {Component, OnInit} from '@angular/core';
import {SelectReceiptServicec} from '../../services/select-receipt.service'
import {CommonReceiptService} from "../../services/common.service";
import {ActivatedRoute} from "@angular/router";


@Component({
  selector: 'app-menu-receipt',
  templateUrl: './menu-receipt.component.html',
  styleUrls: ['./menu-receipt.component.css']
})
export class MenuReceiptComponent implements OnInit {
  // Массив кнопок с их состоянием
  buttons = [
    { id: 'alcohol', label: 'Алкоголь', visible: true, disabled: false },
    { id: 'notAlcohol', label: 'Не алкоголь', visible: true, disabled: false },
    { id: 'RC', label: 'РЦ', visible: false, disabled: false },
    // { id: 'combineOrder', label: 'Объединить заказ', visible: false, disabled: false },
    { id: 'order', label: 'По заказу', visible: false, disabled: false },
    { id: 'outSuppliers', label: 'Внешние поставщики', visible: false, disabled: false }
  ];

  // Массив для кнопок, которые нужно отобразить в данный момент
  buttonsToDisplay = [...this.buttons];

  // Определяем, что должно быть видно в зависимости от текущего состояния
  buttonTransitions = {
    alcohol: [],
    notAlcohol: ['RC', 'outSuppliers'],
    outSuppliers: ['combineOrder', 'order']
  };

  constructor(
    public receiptService: SelectReceiptServicec,
    public commonServices: CommonReceiptService,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {}

  // Метод для обработки клика по кнопке
  onButtonClick(button: any) {
    if (button.id === 'notAlcohol' || button.id === 'outSuppliers') {
      this.updateButtonVisibility(button.id);
    } else {
      this.receiptService.selectReceipt = button.id
      this.commonServices.redirect('choice-order-confirmation', this.route)
    }
  }

  // Обновляем видимость кнопок в зависимости от нажатой кнопки
  updateButtonVisibility(clickedId: string) {
    // Скрываем все кнопки
    this.buttons.forEach(button => button.visible = false);

    // Получаем ID кнопок для отображения на основе текущего нажатия
    const buttonsToShow = this.buttonTransitions[clickedId] || [];

    // Отображаем соответствующие кнопки
    this.buttons.forEach(button => {
      if (buttonsToShow.includes(button.id)) {
        button.visible = true;
      }
    });

    // Обновляем массив кнопок, которые отображаются
    this.buttonsToDisplay = this.buttons.filter(button => button.visible);
  }
}
