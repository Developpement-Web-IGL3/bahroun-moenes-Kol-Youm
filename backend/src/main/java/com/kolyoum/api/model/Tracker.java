package com.kolyoum.api.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Un "suivi" : une chose que l'utilisateur mesure chaque jour
 * (eau bue, heures de sommeil, heures d'étude...).
 */
@Entity
@Table(name = "trackers")
public class Tracker {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String name;

    /** Unité affichée : L, h, kcal, pas, min, pages... */
    @Column(nullable = false, length = 20)
    private String unit;

    /** Emoji servant d'icône. */
    @Column(length = 8)
    private String icon;

    /** Couleur hexadécimale utilisée dans les graphiques (#22c55e). */
    @Column(length = 7)
    private String color;

    /** Catégorie (WATER, SLEEP, STUDY... ou CUSTOM), utilisée pour les conseils. */
    @Column(nullable = false, length = 20)
    private String category = "CUSTOM";

    @Column(nullable = false)
    private Double dailyGoal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private GoalType goalType = GoalType.AT_LEAST;

    /** Incrément utilisé par le bouton d'ajout rapide (+0,25 L, +30 min...). */
    @Column(nullable = false)
    private Double step = 1.0;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Supprimer un suivi supprime aussi toutes ses saisies. */
    @OneToMany(mappedBy = "tracker", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Entry> entries = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getDailyGoal() {
        return dailyGoal;
    }

    public void setDailyGoal(Double dailyGoal) {
        this.dailyGoal = dailyGoal;
    }

    public GoalType getGoalType() {
        return goalType;
    }

    public void setGoalType(GoalType goalType) {
        this.goalType = goalType;
    }

    public Double getStep() {
        return step;
    }

    public void setStep(Double step) {
        this.step = step;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public List<Entry> getEntries() {
        return entries;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
