/*
 тип печатаемого штрих-кода
  * BOX - для коробок
  * NA - для печати палет Невады-Алко
  * ARK - транспортная палета Невады-Алко
  * PFREE - свободная палета
*/
export enum PrintLabel {
  box = 'BOX',
  na = 'NA',
  ark = 'ARK',
  pfree = 'PFREE',
}

/* формат печатной этикетки */
export enum PrintFormat {
  A5 = 'A5',
  A4 = 'A4',
  f60x40 = '60x40'
}
