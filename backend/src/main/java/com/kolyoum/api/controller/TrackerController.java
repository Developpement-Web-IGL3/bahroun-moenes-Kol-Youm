package com.kolyoum.api.controller;

import com.kolyoum.api.dto.ErrorResponse;
import com.kolyoum.api.dto.TrackerDtos.TrackerRequest;
import com.kolyoum.api.dto.TrackerDtos.TrackerResponse;
import com.kolyoum.api.model.User;
import com.kolyoum.api.service.TrackerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trackers")
@Tag(name = "Suivis", description = "CRUD des suivis de l'utilisateur connecté (eau, sommeil, étude...)")
@ApiResponses({
        @ApiResponse(responseCode = "401", description = "Jeton absent ou invalide",
                content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
})
public class TrackerController {

    private final TrackerService trackerService;

    public TrackerController(TrackerService trackerService) {
        this.trackerService = trackerService;
    }

    @GetMapping
    @Operation(summary = "Lister mes suivis", description = "Renvoie tous les suivis de l'utilisateur connecté.")
    @ApiResponse(responseCode = "200", description = "Liste des suivis")
    public List<TrackerResponse> findAll(@Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return trackerService.findAll(user.getId());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtenir un suivi", description = "Renvoie un suivi par son identifiant.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Suivi trouvé"),
            @ApiResponse(responseCode = "404", description = "Suivi introuvable ou appartenant à un autre utilisateur",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public TrackerResponse findById(@Parameter(description = "Identifiant du suivi", example = "1") @PathVariable Long id,
                                    @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return trackerService.findById(id, user.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Créer un suivi", description = "Crée un suivi à partir d'un modèle ou personnalisé.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Suivi créé"),
            @ApiResponse(responseCode = "400", description = "Données invalides",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public TrackerResponse create(@Valid @RequestBody TrackerRequest request,
                                  @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return trackerService.create(request, user.getId());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier un suivi", description = "Remplace toutes les propriétés du suivi.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Suivi modifié"),
            @ApiResponse(responseCode = "400", description = "Données invalides",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Suivi introuvable",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public TrackerResponse update(@Parameter(description = "Identifiant du suivi", example = "1") @PathVariable Long id,
                                  @Valid @RequestBody TrackerRequest request,
                                  @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return trackerService.update(id, request, user.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Supprimer un suivi", description = "Supprime le suivi et toutes ses saisies.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Suivi supprimé"),
            @ApiResponse(responseCode = "404", description = "Suivi introuvable",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public void delete(@Parameter(description = "Identifiant du suivi", example = "1") @PathVariable Long id,
                       @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        trackerService.delete(id, user.getId());
    }
}
