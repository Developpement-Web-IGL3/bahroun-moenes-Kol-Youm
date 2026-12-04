package com.kolyoum.api.controller;

import com.kolyoum.api.dto.AuthDtos.AuthResponse;
import com.kolyoum.api.dto.AuthDtos.LoginRequest;
import com.kolyoum.api.dto.AuthDtos.RegisterRequest;
import com.kolyoum.api.dto.AuthDtos.UserResponse;
import com.kolyoum.api.dto.ErrorResponse;
import com.kolyoum.api.model.User;
import com.kolyoum.api.service.AuthService;
import com.kolyoum.api.service.Mappers;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Authentification", description = "Inscription, connexion et profil de l'utilisateur connecté")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirements // aucune authentification requise
    @Operation(summary = "Créer un compte",
            description = "Crée un nouvel utilisateur et renvoie directement un jeton JWT.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Compte créé"),
            @ApiResponse(responseCode = "400", description = "Données invalides",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "E-mail déjà utilisé",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    @SecurityRequirements
    @Operation(summary = "Se connecter", description = "Vérifie les identifiants et renvoie un jeton JWT.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Connexion réussie"),
            @ApiResponse(responseCode = "400", description = "Données invalides",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "E-mail ou mot de passe incorrect",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    @Operation(summary = "Profil de l'utilisateur connecté",
            description = "Renvoie l'utilisateur correspondant au jeton envoyé.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Utilisateur connecté"),
            @ApiResponse(responseCode = "401", description = "Jeton absent ou invalide",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public UserResponse me(@Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return Mappers.toResponse(user);
    }
}
