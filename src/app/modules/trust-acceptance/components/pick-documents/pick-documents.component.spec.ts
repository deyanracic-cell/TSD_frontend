import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PickDocumentsComponent } from './pick-documents.component';

describe('PickDocumentsComponent', () => {
  let component: PickDocumentsComponent;
  let fixture: ComponentFixture<PickDocumentsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PickDocumentsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PickDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
