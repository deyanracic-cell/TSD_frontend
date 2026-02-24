/**
 * Пользователь выполнивший сборку коробки заказа.
 */
export interface OrderUser {
  id: number
  fio: string
  UserName: string
  UserOS: string
  isValid: boolean
  isMerch: boolean
  barcode: string
  session_start: string | any
  proxy: string
  newSession: boolean
}
