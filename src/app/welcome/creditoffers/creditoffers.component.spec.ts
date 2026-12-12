import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreditoffersComponent } from './creditoffers.component';

describe('CreditoffersComponent', () => {
  let component: CreditoffersComponent;
  let fixture: ComponentFixture<CreditoffersComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreditoffersComponent]
    });
    fixture = TestBed.createComponent(CreditoffersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
