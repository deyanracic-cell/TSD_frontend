import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-collection-map',
  templateUrl: './collection-map.component.html',
  styleUrls: ['./collection-map.component.css']
})
export class CollectionMapComponent implements OnInit {

  map: Array<any> = [
    {
      name: 'A',
      maxX: 29,
      maxY: 40,
      multiplier: 20,
      data: [
        {
          section: '01',
          sites: [
            {
              name: '01a',
              x: 0,
              y: 27,
              vSize: 2,
            },
            {
              name: '02a',
              x: 0,
              y: 26,
            },
            {
              name: '03a',
              x: 0,
              y: 24,
              vSize: 2,
            },
            {
              name: '04a',
              x: 0,
              y: 23,
            },
            {
              name: '05a',
              x: 0,
              y: 20,
              vSize: 2,
            },
            {
              name: '06a',
              x: 0,
              y: 19,
            },
            {
              name: '07a',
              x: 0,
              y: 17,
              vSize: 2,
            },
            {
              name: '08a',
              x: 0,
              y: 16,
            },
          ]
        },
      ]
    },
    {
      name: 'B',
      maxX: 22,
      maxY: 26,
      multiplier: 30,
      data: [
        {
          section: '1',
          sites: [
            {
              name: '01a',
              x: 4,
              y: 21,
            },
            {
              name: '02a',
              x: 3,
              y: 21,
            },
            {
              name: '03a',
              x: 2,
              y: 21,
            },
            {
              name: '04a',
              x: 1,
              y: 21,
            }
          ]
        }
      ]
    }
  ];

  constructor() { }

  ngOnInit() {
  }

}
