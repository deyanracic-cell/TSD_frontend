import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrustAcceptanceDocumentsComponent } from './trust-acceptance-documents.component';

describe('TrustAcceptanceDocumentsComponent', () => {
  let component: TrustAcceptanceDocumentsComponent;
  let fixture: ComponentFixture<TrustAcceptanceDocumentsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TrustAcceptanceDocumentsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrustAcceptanceDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
