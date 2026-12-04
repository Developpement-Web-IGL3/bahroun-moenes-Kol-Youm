import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Tracker } from '../../core/models/models';
import { TrackerCardComponent } from './tracker-card.component';

describe('TrackerCardComponent', () => {
  let fixture: ComponentFixture<TrackerCardComponent>;
  let component: TrackerCardComponent;

  const tracker: Tracker = {
    id: 7,
    name: 'Sommeil',
    unit: 'h',
    icon: '😴',
    color: '#6366f1',
    category: 'SLEEP',
    dailyGoal: 8,
    goalType: 'AT_LEAST',
    step: 0.5,
    createdAt: '2026-12-01T10:00:00',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TrackerCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(TrackerCardComponent);
    component = fixture.componentInstance;
    component.tracker = tracker;
    component.todayValue = 7.5;
    component.hasEntryToday = true;
    component.streak = 4;
    component.lastDays = [true, true, false, null, true, true, true];
    fixture.detectChanges();
  });

  it('affiche le nom, la valeur formatée et la série', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent).toContain('Sommeil');
    expect(el.querySelector('.value')?.textContent).toContain('7 h 30');
    expect(el.querySelector('.streak')?.textContent).toContain('4');
  });

  it('applique la directive appGoalStatus (objectif proche = goal-close)', () => {
    const value = fixture.debugElement.query(By.css('.value')).nativeElement as HTMLElement;
    expect(value.classList).toContain('goal-close');
  });

  it('affiche un point par jour de la semaine', () => {
    expect(fixture.nativeElement.querySelectorAll('.dot').length).toBe(7);
    expect(fixture.nativeElement.querySelectorAll('.dot.met').length).toBe(5);
  });

  it('émet add(+step) au clic sur le bouton +', () => {
    spyOn(component.add, 'emit');
    const buttons = fixture.debugElement.queryAll(By.css('.actions button'));
    buttons[1].nativeElement.click();
    expect(component.add.emit).toHaveBeenCalledWith(0.5);
  });

  it('émet add(-step) au clic sur le bouton −', () => {
    spyOn(component.add, 'emit');
    const buttons = fixture.debugElement.queryAll(By.css('.actions button'));
    buttons[0].nativeElement.click();
    expect(component.add.emit).toHaveBeenCalledWith(-0.5);
  });

  it('émet open(id) au clic sur l\'en-tête', () => {
    spyOn(component.open, 'emit');
    fixture.debugElement.query(By.css('header')).nativeElement.click();
    expect(component.open.emit).toHaveBeenCalledWith(7);
  });
});
