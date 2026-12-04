package com.kolyoum.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * DTO liés à l'authentification, regroupés dans une seule classe.
 */
public final class AuthDtos {

    private AuthDtos() {
    }

    @Schema(description = "Données d'inscription")
    public record RegisterRequest(
            @Schema(description = "Nom affiché", example = "Sarra")
            @NotBlank(message = "Le nom est obligatoire")
            @Size(min = 2, max = 60, message = "Le nom doit contenir entre 2 et 60 caractères")
            String displayName,

            @Schema(description = "Adresse e-mail (sert d'identifiant)", example = "sarra@example.com")
            @NotBlank(message = "L'e-mail est obligatoire")
            @Email(message = "E-mail invalide")
            @Size(max = 120)
            String email,

            @Schema(description = "Mot de passe (8 caractères minimum)", example = "MotDePasse1")
            @NotBlank(message = "Le mot de passe est obligatoire")
            @Size(min = 8, max = 100, message = "Le mot de passe doit contenir au moins 8 caractères")
            String password
    ) {
    }

    @Schema(description = "Identifiants de connexion")
    public record LoginRequest(
            @Schema(example = "demo@kolyoum.app")
            @NotBlank(message = "L'e-mail est obligatoire")
            @Email(message = "E-mail invalide")
            String email,

            @Schema(example = "Demo1234")
            @NotBlank(message = "Le mot de passe est obligatoire")
            String password
    ) {
    }

    @Schema(description = "Utilisateur connecté")
    public record UserResponse(
            @Schema(example = "1") Long id,
            @Schema(example = "Sarra") String displayName,
            @Schema(example = "sarra@example.com") String email,
            @Schema(example = "USER") String role
    ) {
    }

    @Schema(description = "Réponse d'authentification contenant le jeton JWT")
    public record AuthResponse(
            @Schema(description = "Jeton JWT à envoyer dans l'en-tête Authorization: Bearer <token>")
            String token,
            @Schema(description = "Durée de validité du jeton en secondes", example = "86400")
            long expiresIn,
            UserResponse user
    ) {
    }
}
