package com.kolyoum.api.model;

/**
 * Sens de l'objectif d'un suivi.
 * AT_LEAST : il faut atteindre au moins l'objectif (ex. boire 2 L d'eau).
 * AT_MOST  : il ne faut pas dépasser l'objectif (ex. 3 h d'écran maximum).
 */
public enum GoalType {
    AT_LEAST,
    AT_MOST
}
