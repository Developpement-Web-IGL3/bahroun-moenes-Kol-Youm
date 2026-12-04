package com.kolyoum.api.repository;

import com.kolyoum.api.model.Entry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface EntryRepository extends JpaRepository<Entry, Long> {

    List<Entry> findByTrackerIdOrderByDateAsc(Long trackerId);

    List<Entry> findByTrackerIdAndDateBetweenOrderByDateAsc(Long trackerId, LocalDate from, LocalDate to);

    /** Toutes les saisies de l'utilisateur sur une période (tableau de bord, analyses). */
    List<Entry> findByTrackerUserIdAndDateBetweenOrderByDateAsc(Long userId, LocalDate from, LocalDate to);

    /** Ne renvoie la saisie que si son suivi appartient à l'utilisateur. */
    Optional<Entry> findByIdAndTrackerUserId(Long id, Long userId);

    boolean existsByTrackerIdAndDate(Long trackerId, LocalDate date);

    boolean existsByTrackerIdAndDateAndIdNot(Long trackerId, LocalDate date, Long id);
}
