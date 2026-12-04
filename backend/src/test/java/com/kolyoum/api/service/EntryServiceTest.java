package com.kolyoum.api.service;

import com.kolyoum.api.dto.EntryDtos.EntryRequest;
import com.kolyoum.api.dto.EntryDtos.EntryResponse;
import com.kolyoum.api.exception.ConflictException;
import com.kolyoum.api.model.Entry;
import com.kolyoum.api.model.Tracker;
import com.kolyoum.api.repository.EntryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Tests unitaires du service des saisies (sans base de données, avec Mockito).
 */
@ExtendWith(MockitoExtension.class)
class EntryServiceTest {

    @Mock
    private EntryRepository entryRepository;

    @Mock
    private TrackerService trackerService;

    @InjectMocks
    private EntryService entryService;

    private Tracker tracker;

    @BeforeEach
    void setUp() {
        tracker = new Tracker();
        tracker.setId(1L);
    }

    @Test
    void create_saveLaSaisieQuandLeJourEstLibre() {
        LocalDate today = LocalDate.now();
        when(trackerService.getOwned(1L, 7L)).thenReturn(tracker);
        when(entryRepository.existsByTrackerIdAndDate(1L, today)).thenReturn(false);
        when(entryRepository.save(any(Entry.class))).thenAnswer(inv -> {
            Entry e = inv.getArgument(0);
            e.setId(99L);
            return e;
        });

        EntryResponse response = entryService.create(1L, new EntryRequest(today, 1.5, "  "), 7L);

        assertThat(response.id()).isEqualTo(99L);
        assertThat(response.trackerId()).isEqualTo(1L);
        assertThat(response.value()).isEqualTo(1.5);
        assertThat(response.note()).isNull(); // une note vide est enregistrée comme null
    }

    @Test
    void create_refuseUneDeuxiemeSaisiePourLeMemeJour() {
        LocalDate today = LocalDate.now();
        when(trackerService.getOwned(1L, 7L)).thenReturn(tracker);
        when(entryRepository.existsByTrackerIdAndDate(1L, today)).thenReturn(true);

        assertThatThrownBy(() -> entryService.create(1L, new EntryRequest(today, 2.0, null), 7L))
                .isInstanceOf(ConflictException.class);
        verify(entryRepository, never()).save(any());
    }
}
