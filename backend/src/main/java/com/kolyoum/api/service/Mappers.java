package com.kolyoum.api.service;

import com.kolyoum.api.dto.AuthDtos.UserResponse;
import com.kolyoum.api.dto.EntryDtos.EntryResponse;
import com.kolyoum.api.dto.TrackerDtos.TemplateResponse;
import com.kolyoum.api.dto.TrackerDtos.TrackerResponse;
import com.kolyoum.api.model.Entry;
import com.kolyoum.api.model.Tracker;
import com.kolyoum.api.model.TrackerTemplate;
import com.kolyoum.api.model.User;

/**
 * Conversion entité -> DTO.
 * On ne renvoie jamais directement les entités JPA (mot de passe, relations paresseuses...).
 */
public final class Mappers {

    private Mappers() {
    }

    public static UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getDisplayName(), u.getEmail(), u.getRole().name());
    }

    public static TrackerResponse toResponse(Tracker t) {
        return new TrackerResponse(t.getId(), t.getName(), t.getUnit(), t.getIcon(), t.getColor(),
                t.getCategory(), t.getDailyGoal(), t.getGoalType(), t.getStep(), t.getCreatedAt());
    }

    public static EntryResponse toResponse(Entry e) {
        return new EntryResponse(e.getId(), e.getTracker().getId(), e.getDate(), e.getValue(), e.getNote());
    }

    public static TemplateResponse toResponse(TrackerTemplate t) {
        return new TemplateResponse(t.getId(), t.getCategory(), t.getName(), t.getDescription(), t.getUnit(),
                t.getIcon(), t.getColor(), t.getSuggestedGoal(), t.getGoalType(), t.getStep());
    }
}
