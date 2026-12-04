package com.kolyoum.api.exception;

/** Renvoyée en 409 (ex. e-mail déjà utilisé, saisie déjà existante pour ce jour). */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
