package com.kolyoum.api.controller;

import com.kolyoum.api.dto.EntryDtos.EntryRequest;
import com.kolyoum.api.dto.EntryDtos.EntryResponse;
import com.kolyoum.api.dto.ErrorResponse;
import com.kolyoum.api.model.User;
import com.kolyoum.api.service.EntryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "Saisies", description = "CRUD des saisies quotidiennes d'un suivi")
@ApiResponses({
        @ApiResponse(responseCode = "401", description = "Jeton absent ou invalide",
                content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
})
public class EntryController {

    private final EntryService entryService;

    public EntryController(EntryService entryService) {
        this.entryService = entryService;
    }

    @GetMapping("/trackers/{trackerId}/entries")
    @Operation(summary = "Lister les saisies d'un suivi",
            description = "Renvoie les saisies triées par date. Les paramètres from/to permettent de filtrer une période.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Liste des saisies"),
            @ApiResponse(responseCode = "404", description = "Suivi introuvable",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<EntryResponse> findByTracker(
            @Parameter(description = "Identifiant du suivi", example = "1") @PathVariable Long trackerId,
            @Parameter(description = "Date de début incluse (AAAA-MM-JJ)", example = "2026-11-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "Date de fin incluse (AAAA-MM-JJ)", example = "2026-11-30")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return entryService.findByTracker(trackerId, from, to, user.getId());
    }

    @PostMapping("/trackers/{trackerId}/entries")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Ajouter une saisie", description = "Enregistre la valeur d'un jour pour ce suivi (une seule saisie par jour).")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Saisie créée"),
            @ApiResponse(responseCode = "400", description = "Données invalides (date future, valeur négative...)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Suivi introuvable",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Une saisie existe déjà pour ce jour",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public EntryResponse create(@Parameter(description = "Identifiant du suivi", example = "1") @PathVariable Long trackerId,
                                @Valid @RequestBody EntryRequest request,
                                @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return entryService.create(trackerId, request, user.getId());
    }

    @GetMapping("/entries")
    @Operation(summary = "Lister toutes mes saisies sur une période",
            description = "Toutes les saisies de l'utilisateur, tous suivis confondus (par défaut : les 30 derniers jours).")
    @ApiResponse(responseCode = "200", description = "Liste des saisies")
    public List<EntryResponse> findAll(
            @Parameter(description = "Date de début incluse", example = "2026-11-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @Parameter(description = "Date de fin incluse", example = "2026-11-30")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return entryService.findAllForUser(from, to, user.getId());
    }

    @GetMapping("/entries/{id}")
    @Operation(summary = "Obtenir une saisie")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Saisie trouvée"),
            @ApiResponse(responseCode = "404", description = "Saisie introuvable",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public EntryResponse findById(@Parameter(description = "Identifiant de la saisie", example = "10") @PathVariable Long id,
                                  @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return entryService.findById(id, user.getId());
    }

    @PutMapping("/entries/{id}")
    @Operation(summary = "Modifier une saisie", description = "Corrige la date, la valeur ou la note d'une saisie.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Saisie modifiée"),
            @ApiResponse(responseCode = "400", description = "Données invalides",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Saisie introuvable",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Une autre saisie existe déjà pour cette date",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public EntryResponse update(@Parameter(description = "Identifiant de la saisie", example = "10") @PathVariable Long id,
                                @Valid @RequestBody EntryRequest request,
                                @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        return entryService.update(id, request, user.getId());
    }

    @DeleteMapping("/entries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Supprimer une saisie")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Saisie supprimée"),
            @ApiResponse(responseCode = "404", description = "Saisie introuvable",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public void delete(@Parameter(description = "Identifiant de la saisie", example = "10") @PathVariable Long id,
                       @Parameter(hidden = true) @AuthenticationPrincipal User user) {
        entryService.delete(id, user.getId());
    }
}
