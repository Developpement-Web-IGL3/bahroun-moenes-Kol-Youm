package com.kolyoum.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Point d'entrée de l'API Kol-Youm.
 * Swagger UI : http://localhost:8080/swagger
 */
@SpringBootApplication
public class KolYoumApplication {

    public static void main(String[] args) {
        SpringApplication.run(KolYoumApplication.class, args);
    }
}
