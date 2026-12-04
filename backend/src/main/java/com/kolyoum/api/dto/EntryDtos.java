package com.kolyoum.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

/**
 * DTO des saisies quotidiennes.
 */
public final class EntryDtos {

    private EntryDtos() {
    }

    @Schema(description = "Données pour créer ou modifier une saisie")
    public record EntryRequest(
            @Schema(description = "Jour de la saisie (format ISO)", example = "2026-12-03")
            @NotNull(message = "La date est obligatoire")
            @PastOrPresent(message = "La date ne peut pas être dans le futur")
            LocalDate date,

            @Schema(description = "Valeur mesurée ce jour-là", example = "1.75")
            @NotNull(message = "La valeur est obligatoire")
            @PositiveOrZero(message = "La valeur doit être positive ou nulle")
            @Max(value = 1_000_000, message = "Valeur trop grande")
            Double value,

            @Schema(description = "Note facultative", example = "Journée chaude")
            @Size(max = 255, message = "255 caractères maximum")
            String note
    ) {
    }

    @Schema(description = "Une saisie quotidienne")
    public record EntryResponse(
            @Schema(example = "10") Long id,
            @Schema(example = "1") Long trackerId,
            @Schema(example = "2026-12-03") LocalDate date,
            @Schema(example = "1.75") Double value,
            @Schema(example = "Journée chaude") String note
    ) {
    }
}
