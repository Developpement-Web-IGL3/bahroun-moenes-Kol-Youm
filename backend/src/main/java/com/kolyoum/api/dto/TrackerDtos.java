package com.kolyoum.api.dto;

import com.kolyoum.api.model.GoalType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;

/**
 * DTO des suivis (trackers) et des modèles recommandés.
 */
public final class TrackerDtos {

    private TrackerDtos() {
    }

    @Schema(description = "Données pour créer ou modifier un suivi")
    public record TrackerRequest(
            @Schema(description = "Nom du suivi", example = "Eau bue")
            @NotBlank(message = "Le nom est obligatoire")
            @Size(max = 50, message = "50 caractères maximum")
            String name,

            @Schema(description = "Unité de mesure", example = "L")
            @NotBlank(message = "L'unité est obligatoire")
            @Size(max = 20, message = "20 caractères maximum")
            String unit,

            @Schema(description = "Emoji servant d'icône", example = "💧")
            @Size(max = 8)
            String icon,

            @Schema(description = "Couleur hexadécimale", example = "#0ea5e9")
            @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Couleur hexadécimale attendue (#RRGGBB)")
            String color,

            @Schema(description = "Catégorie (WATER, SLEEP, STUDY, CALORIES... ou CUSTOM)", example = "WATER")
            @Size(max = 20)
            String category,

            @Schema(description = "Objectif quotidien", example = "2")
            @NotNull(message = "L'objectif est obligatoire")
            @Positive(message = "L'objectif doit être positif")
            @Max(value = 1_000_000, message = "Objectif trop grand")
            Double dailyGoal,

            @Schema(description = "AT_LEAST = atteindre au moins l'objectif, AT_MOST = ne pas le dépasser", example = "AT_LEAST")
            @NotNull(message = "Le type d'objectif est obligatoire")
            GoalType goalType,

            @Schema(description = "Incrément du bouton d'ajout rapide", example = "0.25")
            @Positive(message = "L'incrément doit être positif")
            Double step
    ) {
    }

    @Schema(description = "Un suivi de l'utilisateur")
    public record TrackerResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "Eau bue") String name,
            @Schema(example = "L") String unit,
            @Schema(example = "💧") String icon,
            @Schema(example = "#0ea5e9") String color,
            @Schema(example = "WATER") String category,
            @Schema(example = "2") Double dailyGoal,
            @Schema(example = "AT_LEAST") GoalType goalType,
            @Schema(example = "0.25") Double step,
            LocalDateTime createdAt
    ) {
    }

    @Schema(description = "Modèle de suivi recommandé")
    public record TemplateResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "WATER") String category,
            @Schema(example = "Eau bue") String name,
            @Schema(example = "Quantité d'eau bue dans la journée") String description,
            @Schema(example = "L") String unit,
            @Schema(example = "💧") String icon,
            @Schema(example = "#0ea5e9") String color,
            @Schema(example = "2") Double suggestedGoal,
            @Schema(example = "AT_LEAST") GoalType goalType,
            @Schema(example = "0.25") Double step
    ) {
    }
}
