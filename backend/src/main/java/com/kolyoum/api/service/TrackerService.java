package com.kolyoum.api.service;

import com.kolyoum.api.dto.TrackerDtos.TemplateResponse;
import com.kolyoum.api.dto.TrackerDtos.TrackerRequest;
import com.kolyoum.api.dto.TrackerDtos.TrackerResponse;
import com.kolyoum.api.exception.ResourceNotFoundException;
import com.kolyoum.api.model.Tracker;
import com.kolyoum.api.repository.TrackerRepository;
import com.kolyoum.api.repository.TrackerTemplateRepository;
import com.kolyoum.api.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Logique métier des suivis. Chaque méthode reçoit l'id de l'utilisateur connecté :
 * un utilisateur ne peut jamais lire ni modifier les suivis d'un autre.
 */
@Service
@Transactional
public class TrackerService {

    private final TrackerRepository trackerRepository;
    private final TrackerTemplateRepository templateRepository;
    private final UserRepository userRepository;

    public TrackerService(TrackerRepository trackerRepository, TrackerTemplateRepository templateRepository,
                          UserRepository userRepository) {
        this.trackerRepository = trackerRepository;
        this.templateRepository = templateRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<TrackerResponse> findAll(Long userId) {
        return trackerRepository.findByUserIdOrderByCreatedAtAsc(userId).stream()
                .map(Mappers::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TrackerResponse findById(Long id, Long userId) {
        return Mappers.toResponse(getOwned(id, userId));
    }

    public TrackerResponse create(TrackerRequest request, Long userId) {
        Tracker tracker = new Tracker();
        tracker.setUser(userRepository.getReferenceById(userId));
        apply(tracker, request);
        return Mappers.toResponse(trackerRepository.save(tracker));
    }

    public TrackerResponse update(Long id, TrackerRequest request, Long userId) {
        Tracker tracker = getOwned(id, userId);
        apply(tracker, request);
        return Mappers.toResponse(tracker);
    }

    public void delete(Long id, Long userId) {
        trackerRepository.delete(getOwned(id, userId));
    }

    @Transactional(readOnly = true)
    public List<TemplateResponse> findTemplates() {
        return templateRepository.findAll().stream().map(Mappers::toResponse).toList();
    }

    /** Utilisé aussi par EntryService pour vérifier la propriété du suivi. */
    @Transactional(readOnly = true)
    public Tracker getOwned(Long id, Long userId) {
        return trackerRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Suivi introuvable : " + id));
    }

    private void apply(Tracker tracker, TrackerRequest r) {
        tracker.setName(r.name().trim());
        tracker.setUnit(r.unit().trim());
        tracker.setIcon(r.icon() == null || r.icon().isBlank() ? "📊" : r.icon());
        tracker.setColor(r.color() == null || r.color().isBlank() ? "#0d9488" : r.color());
        tracker.setCategory(r.category() == null || r.category().isBlank() ? "CUSTOM" : r.category().toUpperCase());
        tracker.setDailyGoal(r.dailyGoal());
        tracker.setGoalType(r.goalType());
        tracker.setStep(r.step() == null ? 1.0 : r.step());
    }
}
