import { IPrinter } from './printer';

export interface IPrint {
  userid: string;
  type: string;
  printerGuid: string;
  reprint?: ReprintTypes;
  splitter?: string;
  template?: string;
  tasks?: string[];
  taskTemplates?: TemplateAndTask[];
}

export enum ReprintTypes {
  printAll = 'printAll',
  skipPrinted = 'skipPrinted',
}

export interface TemplateAndTask {
  template: string;
  task: string
}

export interface IPrintingInfo {
  group: string;
  splitter?: string;
  positions: number;
  templates: ITemplateInfo[];
  tasksByTemplate: {
    [index: string]: string[]
  };
  taskWithTemplate?: TemplateAndTask[]
  printer: IPrinter;
}

export interface ITemplateInfo {
  printed?: boolean;
  template: string;
  name: string;
}

export function getReprintTypeTitle(reprintType: ReprintTypes): string {
  const reprintTitle = {
    [ReprintTypes.printAll]: "Печатать все",
    [ReprintTypes.skipPrinted]: "Пропускать уже напечатанные"
  }

  return reprintTitle[reprintType]
}
