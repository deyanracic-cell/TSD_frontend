import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PalletsListComponent } from './pallets-list.component';

describe('PalletsListComponent', () => {
  let component: PalletsListComponent;
  let fixture: ComponentFixture<PalletsListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PalletsListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PalletsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
