package com.kolyoum.api.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Informations générales de la documentation OpenAPI et déclaration
 * du schéma d'authentification "Bearer JWT" (bouton "Authorize" de Swagger UI).
 */
@Configuration
public class OpenApiConfig {

    public static final String BEARER = "bearerAuth";

    @Bean
    public OpenAPI kolyoumOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Kol-Youm API")
                        .version("1.0.0")
                        .description("""
                                API REST de **Kol-Youm**, une application de suivi d'habitudes quotidiennes.

                                1. Créez un compte avec `POST /api/auth/register` (ou connectez-vous avec le compte de démo \
                                `demo@kolyoum.app` / `Demo1234`).
                                2. Copiez le `token` reçu et cliquez sur **Authorize**.
                                3. Testez les endpoints des suivis et des saisies.
                                """)
                        .contact(new Contact().name("Projet Angular ICE4")))
                .addSecurityItem(new SecurityRequirement().addList(BEARER))
                .components(new Components().addSecuritySchemes(BEARER, new SecurityScheme()
                        .name(BEARER)
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")));
    }
}
