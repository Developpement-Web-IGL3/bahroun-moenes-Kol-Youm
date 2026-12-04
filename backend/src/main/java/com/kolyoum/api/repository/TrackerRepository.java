package com.kolyoum.api.repository;

import com.kolyoum.api.model.Tracker;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TrackerRepository extends JpaRepository<Tracker, Long> {

    List<Tracker> findByUserIdOrderByCreatedAtAsc(Long userId);

    /** Ne renvoie le suivi que s'il appartient bien à l'utilisateur. */
    Optional<Tracker> findByIdAndUserId(Long id, Long userId);
}
