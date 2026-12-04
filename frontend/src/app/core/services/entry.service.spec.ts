import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Entry, Tracker } from '../models/models';
import { todayIso } from '../utils/date.utils';
import { EntryService } from './entry.service';

describe('EntryService', () => {
  let service: EntryService;
  let http: HttpTestingController;
  const today = todayIso();

  const tracker = { id: 1, unit: 'L', dailyGoal: 2, goalType: 'AT_LEAST', step: 0.25 } as Tracker;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    service = TestBed.inject(EntryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function loadWith(entries: Entry[]): void {
    service.load().subscribe();
    http.expectOne((req) => req.url === '/api/entries').flush(entries);
  }

  it('quickAdd() crée la saisie du jour si elle n\'existe pas', () => {
    loadWith([]);
    service.quickAdd(tracker, 0.25).subscribe();

    const req = http.expectOne('/api/trackers/1/entries');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ date: today, value: 0.25 });
    req.flush({ id: 5, trackerId: 1, date: today, value: 0.25 });

    expect(service.find(1, today)?.value).toBe(0.25);
  });

  it('quickAdd() ajoute à la saisie existante du jour', () => {
    loadWith([{ id: 5, trackerId: 1, date: today, value: 1.5 }]);
    service.quickAdd(tracker, 0.25).subscribe();

    const req = http.expectOne('/api/entries/5');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.value).toBe(1.75);
    req.flush({ id: 5, trackerId: 1, date: today, value: 1.75 });

    expect(service.find(1, today)?.value).toBe(1.75);
  });

  it('quickAdd() ne descend jamais sous zéro', () => {
    loadWith([{ id: 5, trackerId: 1, date: today, value: 0.1 }]);
    service.quickAdd(tracker, -0.25).subscribe();

    const req = http.expectOne('/api/entries/5');
    expect(req.request.body.value).toBe(0);
    req.flush({ id: 5, trackerId: 1, date: today, value: 0 });
  });
});
