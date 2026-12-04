package com.kolyoum.api.model;

import jakarta.persistence.*;

import java.time.LocalDate;

/**
 * Une "saisie" : la valeur enregistrée pour un suivi à une date donnée.
 * Une seule saisie par suivi et par jour (contrainte d'unicité).
 */
@Entity
@Table(
        name = "entries",
        uniqueConstraints = @UniqueConstraint(name = "uk_entry_tracker_date", columnNames = {"tracker_id", "entry_date"})
)
public class Entry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tracker_id", nullable = false)
    private Tracker tracker;

    @Column(name = "entry_date", nullable = false)
    private LocalDate date;

    @Column(name = "entry_value", nullable = false)
    private Double value;

    @Column(length = 255)
    private String note;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Tracker getTracker() {
        return tracker;
    }

    public void setTracker(Tracker tracker) {
        this.tracker = tracker;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public Double getValue() {
        return value;
    }

    public void setValue(Double value) {
        this.value = value;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}
