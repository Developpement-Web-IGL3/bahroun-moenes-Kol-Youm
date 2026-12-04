package com.kolyoum.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.Map;

@Schema(description = "Format commun des erreurs renvoyées par l'API")
public record ErrorResponse(
        @Schema(example = "400") int status,
        @Schema(example = "Bad Request") String error,
        @Schema(example = "Certains champs sont invalides") String message,
        @Schema(description = "Erreurs par champ (validation)", example = "{\"name\": \"Le nom est obligatoire\"}")
        Map<String, String> fieldErrors,
        @Schema(example = "/api/trackers") String path,
        LocalDateTime timestamp
) {
    public static ErrorResponse of(int status, String error, String message, String path) {
        return new ErrorResponse(status, error, message, null, path, LocalDateTime.now());
    }
}
