package com.kolyoum.api.exception;

/** Renvoyée en 404 par GlobalExceptionHandler. */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
