/**
 * Класс содержит в себе массив объектов, суть которых добавить урлы в
 * маршурты роутера для компонент, которые полностью идентичны и
 * по логике копия инвентаризации.
 */
export class UniversalDocModel {
  /**
   * Список объектов, где url - это строка урла из 1С (до знака вопроса),
   * а tasktype - тип задания в 1С (нужно для TaskService)
   * После обновления для навигации используется только tasktype == typecode
   * @type {any[]}
   */
  public static customUrls: any[] = [
    {
      url: 'wares-set-custom',
      tasktype: 'UDOC'
    },
    {
      url: 'typecode',
      tasktype: 'TYPECODE'
    },
    // {
    //   url: 'mbcorrection',
    //   tasktype: 'MBCORRECTION'
    // },
    // {
    //   url: 'ebcorrection',
    //   tasktype: 'EBCORRECTION'
    // },
    {
      url: 'correction',
      tasktype: 'CORRECTION'
    },
    {
      url: 'transfer',
      tasktype: 'TRANSFER'
    },
    {
      url: 'writeoff',
      tasktype: 'WRITEOFF'
    },
    {
      url: 'promocheck',
      tasktype: 'PROMOCHECK'
    },
    {
      url: 'return',
      tasktype: 'RETURN'
    }
    // {
    //   url: 'production',
    //   tasktype: 'PRODUCTION'
    // },
    // {
    //   url: 'localsale',
    //   tasktype: 'LOCALSALE'
    // },
    // {
    //   url: 'markdown',
    //   tasktype: 'MARKDOWN'
    // }
  ];

}
