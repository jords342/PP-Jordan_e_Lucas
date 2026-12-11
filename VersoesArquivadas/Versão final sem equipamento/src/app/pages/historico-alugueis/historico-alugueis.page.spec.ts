import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoricoAlugueisPage } from './historico-alugueis.page';

describe('HistoricoAlugueisPage', () => {
  let component: HistoricoAlugueisPage;
  let fixture: ComponentFixture<HistoricoAlugueisPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(HistoricoAlugueisPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
