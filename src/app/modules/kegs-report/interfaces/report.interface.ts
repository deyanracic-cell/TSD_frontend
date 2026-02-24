export interface IReport {
  error: boolean,
  mes: string,
  errorCode: number,
  data?: IProduct[]
}

export interface IProduct {
  code: number,
  name: string,
  label: string,
  date: string,
  number: number,
  quantity: number
}