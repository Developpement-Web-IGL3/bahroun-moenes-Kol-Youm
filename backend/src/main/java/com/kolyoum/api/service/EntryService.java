package com.kolyoum.api.service;

import com.kolyoum.api.dto.EntryDtos.EntryRequest;
import com.kolyoum.api.dto.EntryDtos.EntryResponse;
import com.kolyoum.api.exception.ConflictException;
import com.kolyoum.api.exception.ResourceNotFoundException;
import com.kolyoum.api.model.Entry;
import com.kolyoum.api.model.Tracker;
import com.kolyoum.api.repository.EntryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Logique métier des saisies quotidiennes.
 */
@Service
@Transactional
public class EntryService {

    private final EntryRepository entryRepository;
    private final TrackerService trackerService;

    public EntryService(EntryRepository entryRepository, TrackerService trackerService) {
        this.entryRepository = entryRepository;
        this.trackerService = trackerService;
    }

    /** Saisies d'un suivi, éventuellement filtrées par période. */
    @Transactional(readOnly = true)
    public List<EntryResponse> findByTracker(Long trackerId, LocalDate from, LocalDate to, Long userId) {
        trackerService.getOwned(trackerId, userId);
        List<Entry> entries = (from == null && to == null)
                ? entryRepository.findByTrackerIdOrderByDateAsc(trackerId)
                : entryRepository.findByTrackerIdAndDateBetweenOrderByDateAsc(trackerId,
                    from != null ? from : LocalDate.of(1970, 1, 1),
                    to != null ? to : LocalDate.now());
        return entries.stream().map(Mappers::toResponse).toList();
    }

    /** Toutes les saisies de l'utilisateur entre deux dates (tous suivis confondus). */
    @Transactional(readOnly = true)
    public List<EntryResponse> findAllForUser(LocalDate from, LocalDate to, Long userId) {
        LocalDate end = to != null ? to : LocalDate.now();
        LocalDate start = from != null ? from : end.minusDays(30);
        return entryRepository.findByTrackerUserIdAndDateBetweenOrderByDateAsc(userId, start, end)
                .stream().map(Mappers::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public EntryResponse findById(Long id, Long userId) {
        return Mappers.toResponse(getOwned(id, userId));
    }

    public EntryResponse create(Long trackerId, EntryRequest request, Long userId) {
        Tracker tracker = trackerService.getOwned(trackerId, userId);
        if (entryRepository.existsByTrackerIdAndDate(trackerId, request.date())) {
            throw new ConflictException("Une saisie existe déjà pour ce jour, modifiez-la plutôt");
        }
        Entry entry = new Entry();
        entry.setTracker(tracker);
        apply(entry, request);
        return Mappers.toResponse(entryRepository.save(entry));
    }

    public EntryResponse update(Long id, EntryRequest request, Long userId) {
        Entry entry = getOwned(id, userId);
        if (entryRepository.existsByTrackerIdAndDateAndIdNot(entry.getTracker().getId(), request.date(), id)) {
            throw new ConflictException("Une autre saisie existe déjà pour ce jour");
        }
        apply(entry, request);
        return Mappers.toResponse(entry);
    }

    public void delete(Long id, Long userId) {
        entryRepository.delete(getOwned(id, userId));
    }

    private Entry getOwned(Long id, Long userId) {
        return entryRepository.findByIdAndTrackerUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Saisie introuvable : " + id));
    }

    private void apply(Entry entry, EntryRequest r) {
        entry.setDate(r.date());
        entry.setValue(r.value());
        entry.setNote(r.note() == null || r.note().isBlank() ? null : r.note().trim());
    }
}
