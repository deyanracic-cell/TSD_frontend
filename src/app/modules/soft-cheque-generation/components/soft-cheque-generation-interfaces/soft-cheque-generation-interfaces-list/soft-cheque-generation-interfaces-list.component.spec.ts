import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChequeGenerationInterfacesListComponent } from './soft-cheque-generation-interfaces-list.component';

describe('SoftChequeGenerationInterfacesListComponent', () => {
  let component: SoftChequeGenerationInterfacesListComponent;
  let fixture: ComponentFixture<SoftChequeGenerationInterfacesListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChequeGenerationInterfacesListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChequeGenerationInterfacesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
