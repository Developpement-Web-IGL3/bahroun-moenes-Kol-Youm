package com.kolyoum.api.model;

import jakarta.persistence.*;

/**
 * Modèle de suivi recommandé (eau, sommeil, étude...).
 * Les modèles sont créés au démarrage par DataSeeder et proposés à l'utilisateur.
 */
@Entity
@Table(name = "tracker_templates")
public class TrackerTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String category;

    @Column(nullable = false, length = 50)
    private String name;

    @Column(length = 255)
    private String description;

    @Column(nullable = false, length = 20)
    private String unit;

    @Column(length = 8)
    private String icon;

    @Column(length = 7)
    private String color;

    @Column(nullable = false)
    private Double suggestedGoal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private GoalType goalType;

    @Column(nullable = false)
    private Double step;

    protected TrackerTemplate() {
        // requis par JPA
    }

    public TrackerTemplate(String category, String name, String description, String unit, String icon,
                           String color, Double suggestedGoal, GoalType goalType, Double step) {
        this.category = category;
        this.name = name;
        this.description = description;
        this.unit = unit;
        this.icon = icon;
        this.color = color;
        this.suggestedGoal = suggestedGoal;
        this.goalType = goalType;
        this.step = step;
    }

    public Long getId() {
        return id;
    }

    public String getCategory() {
        return category;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public String getUnit() {
        return unit;
    }

    public String getIcon() {
        return icon;
    }

    public String getColor() {
        return color;
    }

    public Double getSuggestedGoal() {
        return suggestedGoal;
    }

    public GoalType getGoalType() {
        return goalType;
    }

    public Double getStep() {
        return step;
    }
}
