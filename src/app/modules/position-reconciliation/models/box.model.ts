import { observable, action } from "mobx";

export class Box {
  id: number
  /**
   * ШК коробки
   */
  boxBarcode: string
  /**
   * Наименование номенклатуры
   */
  waresName: string
  /**
   * Кол-во товаров в коробке
   */
  waresCount: number
  /**
   * Получен ли статус из ERP
   */
  isProcessed: boolean
  /**
   * Выбранна ли коробка и отсканированна
   */
  @observable isSelected: boolean
  /**
   * Кол-во корректных бутылок
   */
  waresCorrect: number
  /**
   * Слой
   */
  layer: number
  /**
   * На какой паллете лежит
   */
  palletBarcode: string

  constructor({
    boxBarcode, 
    waresName, 
    waresCount, 
    isProcessed, 
    isSelected, 
    waresCorrect,
    layer,
    palletBarcode
  }) {
    [
      this.boxBarcode,
      this.waresName,
      this.waresCount,
      this.isProcessed,
      this.isSelected,
      this.waresCorrect,
      this.layer,
      this.palletBarcode
    ] = [
      boxBarcode,
      waresName,
      waresCount,
      isProcessed,
      isSelected,
      waresCorrect,
      layer,
      palletBarcode
    ];
  }

  @action offSelected() {
    this.isSelected = false
  }

  get isVerify(): boolean {
    const {isProcessed, waresCount, waresCorrect} = this
    return isProcessed && waresCount === waresCorrect
  }

}