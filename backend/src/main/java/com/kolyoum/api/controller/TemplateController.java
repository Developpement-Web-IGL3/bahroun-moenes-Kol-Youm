package com.kolyoum.api.controller;

import com.kolyoum.api.dto.TrackerDtos.TemplateResponse;
import com.kolyoum.api.service.TrackerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/templates")
@Tag(name = "Modèles", description = "Suivis recommandés proposés à la création")
public class TemplateController {

    private final TrackerService trackerService;

    public TemplateController(TrackerService trackerService) {
        this.trackerService = trackerService;
    }

    @GetMapping
    @SecurityRequirements
    @Operation(summary = "Lister les modèles de suivis recommandés",
            description = "Eau, sommeil, étude, calories, pas, sport... avec un objectif suggéré. Accessible sans connexion.")
    @ApiResponse(responseCode = "200", description = "Liste des modèles")
    public List<TemplateResponse> findAll() {
        return trackerService.findTemplates();
    }
}
