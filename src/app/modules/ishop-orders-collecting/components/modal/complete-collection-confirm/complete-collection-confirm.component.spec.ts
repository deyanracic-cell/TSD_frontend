import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CompleteCollectionConfirmComponent } from './complete-collection-confirm.component';

describe('CompleteCollectionConfirmComponent', () => {
  let component: CompleteCollectionConfirmComponent;
  let fixture: ComponentFixture<CompleteCollectionConfirmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CompleteCollectionConfirmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompleteCollectionConfirmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
