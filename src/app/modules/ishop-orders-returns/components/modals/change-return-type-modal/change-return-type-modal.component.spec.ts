import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeReturnTypeModalComponent } from './change-return-type-modal.component';

describe('ChangeReturnTypeModalComponent', () => {
  let component: ChangeReturnTypeModalComponent;
  let fixture: ComponentFixture<ChangeReturnTypeModalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ChangeReturnTypeModalComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeReturnTypeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
