import { Injectable } from '@angular/core';
import { TaskStatus } from 'app/models/task-status';
import { RestService } from 'app/modules/shared/services/rest.service';
import { Observable, of } from 'rxjs';
import { WriteOffMarksApi } from '../interfaces/write-off-marks-api.interface';
import { DocumentTask, HttpFoundDocuments, HttpDocumentTask, HttpWares, Ware } from '../models/write-off-marks.models';

@Injectable()
export class WriteOffMarksApiMockService implements WriteOffMarksApi {
  private userid = ''

  constructor(private rest: RestService) {
    console.log('Using mock: WriteOffMarksApiMockService');
    this.initLocalStorage()

    this.userid = this.rest.auth.id
  }

  initLocalStorage(): void {
    localStorage.setItem("wares", JSON.stringify(mockWares))
  }

   findTask(): Observable<HttpFoundDocuments> {
    console.log('Mock.findTask:', mockNotFoundDocs)
    return of(mockNotFoundDocs);
  }

  createTask(): Observable<HttpDocumentTask> {
    console.log('Mock.createTask:', createdDoc)
    return of(createdDoc)
  }

  setTaskStatus(task: DocumentTask, status: TaskStatus): Observable<HttpDocumentTask> {
    doc.status = status
    return of({
      error: false,
      mes: "",
      errorCode: 0,
      data: doc
    })
  }

  getTaskWares(task: DocumentTask): Observable<HttpWares> {
    console.log('Mock.getTaskWares:', JSON.parse(localStorage.getItem('wares')))

    return of(JSON.parse(localStorage.getItem('wares')))
  }

  addMark(task: DocumentTask, mark: string): Observable<HttpWares> {
    console.log('Mock.addMark:', task, mark)

    const foundMark = mockMarks.find((item) => item.mark === mark)
    if (foundMark) {
      const httpWares = JSON.parse(localStorage.getItem('wares'))
      if (!httpWares.data.wares.find(item => item.code === foundMark.code)) {
        httpWares.data.wares.push({
          code: foundMark.code,
          name: foundMark.name,
          quantity: 0
        })
      }

      httpWares.data.wares
        .filter((item) => item.code === foundMark.code)
        .forEach((item) => item.quantity++)

      localStorage.setItem("wares", JSON.stringify(httpWares))
      return this.getTaskWares(task)
    }

    return of(
      {
        error: true,
        mes: `Неизвестная марка: ${mark}`,
        errorCode: 0,
      }
    )
  }

  delWare(task: DocumentTask, ware: Ware): Observable<HttpWares> {
    console.log('Mock.delWare:', task, ware)

    const httpWares = JSON.parse(localStorage.getItem('wares'))
    httpWares.data.wares = httpWares.data.wares.filter((item) => item.code !== ware.code)
    localStorage.setItem("wares", JSON.stringify(httpWares))

    return this.getTaskWares(task)
  }

  delMark(task: DocumentTask, ware: Ware, mark: string): Observable<HttpWares> {

    console.log('Mock.delMark:', task, ware, mark)
    const foundMark = mockMarks.find((item) => item.mark === mark)
    if (!foundMark) {
      return of({
        error: true,
        mes: 'Неизвестная марка.',
        errorCode: 1
      })
    } else if (foundMark.code !== ware.code) {
      return of({
        error: true,
        mes: 'Код марки не совпадает с кодом товара..',
        errorCode: 1
      })
    }

    const httpWares = JSON.parse(localStorage.getItem('wares'))
    httpWares.data.wares = httpWares.data.wares
      .map((item) => {
        if (item.code === ware.code) item.quantity--
        return item
      })
    httpWares.data.wares = httpWares.data.wares.filter(item => item.quantity > 0)
    localStorage.setItem("wares", JSON.stringify(httpWares))

    return this.getTaskWares(task)
  }

}

const doc: DocumentTask = {
  guid: "4dc8dd7b-b7c6-11eb-812c-005056911f21",
  type: "WRITEOFFMARKS",
  status: TaskStatus.performed,
  name: "Задание сотрудника 000001052 от 18.05.2021 20:46:31",
  num: "000001052",
  date: "2021-05-18T20:46:31"
}

const createdDoc = {
  error: false,
  mes: "",
  errorCode: 0,
  data: doc
}


const mockFoundDocs: HttpFoundDocuments = {
  error: false,
  mes: '',
  errorCode: 0,
  WRITEOFFMARKS: {
    name: 'Списание марок',
    quantity: 1,
    tasks: [
      doc,
    ]
  }
}

const mockNotFoundDocs: HttpFoundDocuments = {
  error: false,
  mes: '',
  errorCode: 0,
  WRITEOFFMARKS: {
    name: 'Списание марок',
    quantity: 0,
    tasks: [
    ]
  }
}

const waresList: Ware[] = [
  {
    code: "49999",
    name: "Сахар русский",
    quantity: 2
  },
  {
    code: "451461",
    name: "Молоко питьевое",
    quantity: 4
  },
  {
    code: "46817",
    name: "Йогурт \"Манго\" м.д.ж 3,0-4,3% 200г",
    quantity: 2
  },
  {
    code: "49202",
    name: "Йогурт \"Банан\" натуральный м.д.ж. 3,0-4,3% 200г",
    quantity: 1
  }
]

const mockWares: HttpWares = {
  error: false,
  mes: "",
  errorCode: 0,
  data: {
    wares: waresList
  }
}


interface MarkInfo {
  code: string,
  name: string,
  mark: string
}


const mockMarks: MarkInfo[] = [
  {
      "code": "49203",
      "name": "Йогурт с семенами чиа и киви м.д.ж 3,0 - 4,3% 200г",
      "mark": "0104640110150590215Z6bAK93Dvjy"
  },
  {
      "code": "49203",
      "name": "Йогурт с семенами чиа и киви м.д.ж 3,0 - 4,3% 200г",
      "mark": "0104640110150590215ZKpPD93ek2v"
  },
  {
      "code": "49203",
      "name": "Йогурт с семенами чиа и киви м.д.ж 3,0 - 4,3% 200г",
      "mark": "0104640110150590215zlhot93Yr+8"
  },
  {
      "code": "451461",
      "name": "Молоко питьевое",
      "mark": "0104640110150408215>a,Jb93foyw"
  },
  {
      "code": "451461",
      "name": "Молоко питьевое",
      "mark": "01046401101504082150A;sr932XrA"
  },
  {
      "code": "46817",
      "name": "Йогурт \"Манго\" м.д.ж 3,0-4,3% 200г",
      "mark": "0104640110150354215\"pNLA93e1K2"
  },
  {
      "code": "46817",
      "name": "Йогурт \"Манго\" м.д.ж 3,0-4,3% 200г",
      "mark": "0104640110150354215(:8Mx93pJbi"
  },
  {
      "code": "46817",
      "name": "Йогурт \"Манго\" м.д.ж 3,0-4,3% 200г",
      "mark": "0104640110150354215)mY*-93xQze"
  },
  {
      "code": "46817",
      "name": "Йогурт \"Манго\" м.д.ж 3,0-4,3% 200г",
      "mark": "0104640110150354215/:ODt93sMry"
  },
  {
      "code": "46817",
      "name": "Йогурт \"Манго\" м.д.ж 3,0-4,3% 200г",
      "mark": "0104640110150354215:o+VJ93qYY5"
  },
  {
      "code": "46817",
      "name": "Йогурт \"Манго\" м.д.ж 3,0-4,3% 200г",
      "mark": "0104640110150354215_og/:93lvvW"
  },
  {
      "code": "49202",
      "name": "Йогурт \"Банан\" натуральный м.д.ж. 3,0-4,3% 200г",
      "mark": "0104640110150569215y*oC/939JLt"
  },
  {
      "code": "49202",
      "name": "Йогурт \"Банан\" натуральный м.д.ж. 3,0-4,3% 200г",
      "mark": "0104640110150569215y//Qv93uBhS"
  },
  {
      "code": "49202",
      "name": "Йогурт \"Банан\" натуральный м.д.ж. 3,0-4,3% 200г",
      "mark": "0104640110150569215yF*Uo93dhl4"
  },
  {
      "code": "49202",
      "name": "Йогурт \"Банан\" натуральный м.д.ж. 3,0-4,3% 200г",
      "mark": "0104640110150569215Y'Par93v9+o"
  },
  {
      "code": "49202",
      "name": "Йогурт \"Банан\" натуральный м.д.ж. 3,0-4,3% 200г",
      "mark": "0104640110150569215z,R(293794b"
  }
]

// Тестовые марки не из списка
// 49 203	Йогурт с семенами чиа и киви м.д.ж 3,0 - 4,3% 200г	0104640110150590215ONteJ93Wku/
// 49 203	Йогурт с семенами чиа и киви м.д.ж 3,0 - 4,3% 200г	0104640110150590215oQC*&936leh
// 49 203	Йогурт с семенами чиа и киви м.д.ж 3,0 - 4,3% 200г	0104640110150590215oQM1Q93fNVT
// 46 817	Йогурт "Манго" м.д.ж 3,0-4,3% 200г	0104640110150354215fPjTx93bpX7
// 46 817	Йогурт "Манго" м.д.ж 3,0-4,3% 200г	0104640110150354215G(;9493Ak1T
