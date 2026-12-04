package com.kolyoum.api.config;

import com.kolyoum.api.model.*;
import com.kolyoum.api.repository.EntryRepository;
import com.kolyoum.api.repository.TrackerRepository;
import com.kolyoum.api.repository.TrackerTemplateRepository;
import com.kolyoum.api.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Remplit la base au démarrage :
 * - les modèles de suivis recommandés (toujours) ;
 * - un compte de démonstration avec 60 jours de données (si APP_SEED_DEMO=true).
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    public static final String DEMO_EMAIL = "demo@kolyoum.app";

    private final TrackerTemplateRepository templateRepository;
    private final UserRepository userRepository;
    private final TrackerRepository trackerRepository;
    private final EntryRepository entryRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedDemo;

    public DataSeeder(TrackerTemplateRepository templateRepository, UserRepository userRepository,
                      TrackerRepository trackerRepository, EntryRepository entryRepository,
                      PasswordEncoder passwordEncoder, @Value("${APP_SEED_DEMO:true}") boolean seedDemo) {
        this.templateRepository = templateRepository;
        this.userRepository = userRepository;
        this.trackerRepository = trackerRepository;
        this.entryRepository = entryRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedDemo = seedDemo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedTemplates();
        if (seedDemo) {
            seedDemoAccount();
        }
    }

    private void seedTemplates() {
        if (templateRepository.count() > 0) {
            return;
        }
        templateRepository.saveAll(List.of(
                new TrackerTemplate("WATER", "Eau bue", "Quantité d'eau bue dans la journée",
                        "L", "💧", "#0ea5e9", 2.0, GoalType.AT_LEAST, 0.25),
                new TrackerTemplate("SLEEP", "Sommeil", "Heures de sommeil de la nuit précédente",
                        "h", "😴", "#6366f1", 8.0, GoalType.AT_LEAST, 0.5),
                new TrackerTemplate("STUDY", "Étude", "Temps passé à étudier ou réviser",
                        "h", "📚", "#f59e0b", 3.0, GoalType.AT_LEAST, 0.5),
                new TrackerTemplate("CALORIES", "Calories", "Calories consommées dans la journée",
                        "kcal", "🍎", "#ef4444", 2200.0, GoalType.AT_MOST, 100.0),
                new TrackerTemplate("STEPS", "Pas", "Nombre de pas effectués",
                        "pas", "👟", "#22c55e", 8000.0, GoalType.AT_LEAST, 500.0),
                new TrackerTemplate("SPORT", "Sport", "Minutes d'activité physique",
                        "min", "🏃", "#14b8a6", 30.0, GoalType.AT_LEAST, 10.0),
                new TrackerTemplate("READING", "Lecture", "Pages lues",
                        "pages", "📖", "#a855f7", 20.0, GoalType.AT_LEAST, 5.0),
                new TrackerTemplate("MEDITATION", "Méditation", "Minutes de méditation ou de respiration",
                        "min", "🧘", "#8b5cf6", 10.0, GoalType.AT_LEAST, 5.0),
                new TrackerTemplate("SCREEN", "Temps d'écran", "Temps passé sur le téléphone (loisirs)",
                        "h", "📱", "#64748b", 3.0, GoalType.AT_MOST, 0.5),
                new TrackerTemplate("CAFFEINE", "Café", "Tasses de café ou boissons caféinées",
                        "tasses", "☕", "#92400e", 2.0, GoalType.AT_MOST, 1.0)
        ));
        log.info("Modèles de suivis créés");
    }

    private void seedDemoAccount() {
        if (userRepository.existsByEmailIgnoreCase(DEMO_EMAIL)) {
            return;
        }
        User demo = new User();
        demo.setDisplayName("Démo");
        demo.setEmail(DEMO_EMAIL);
        demo.setPassword(passwordEncoder.encode("Demo1234"));
        userRepository.save(demo);

        Tracker water = tracker(demo, "Eau bue", "L", "💧", "#0ea5e9", "WATER", 2.0, GoalType.AT_LEAST, 0.25);
        Tracker sleep = tracker(demo, "Sommeil", "h", "😴", "#6366f1", "SLEEP", 8.0, GoalType.AT_LEAST, 0.5);
        Tracker study = tracker(demo, "Étude", "h", "📚", "#f59e0b", "STUDY", 3.0, GoalType.AT_LEAST, 0.5);
        Tracker screen = tracker(demo, "Temps d'écran", "h", "📱", "#64748b", "SCREEN", 3.0, GoalType.AT_MOST, 0.5);

        // Données pseudo-aléatoires mais reproductibles (graine fixe).
        // Le temps d'étude est volontairement lié au sommeil pour illustrer la page "Analyses".
        Random random = new Random(42);
        List<Entry> entries = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 59; i >= 1; i--) {
            LocalDate day = today.minusDays(i);
            double sleepHours = round(5.5 + random.nextDouble() * 3.5, 0.5);
            double studyHours = round(Math.max(0, (sleepHours - 5) * 0.9 + random.nextGaussian() * 0.6), 0.5);
            double screenHours = round(Math.max(0.5, 4.5 - studyHours * 0.6 + random.nextGaussian() * 0.7), 0.5);
            double waterLiters = round(1.0 + random.nextDouble() * 1.6, 0.25);

            entries.add(entry(sleep, day, sleepHours));
            entries.add(entry(water, day, waterLiters));
            if (random.nextDouble() > 0.1) { // quelques jours sans saisie, comme dans la vraie vie
                entries.add(entry(study, day, studyHours));
            }
            entries.add(entry(screen, day, screenHours));
        }
        entryRepository.saveAll(entries);
        log.info("Compte de démonstration créé : {} / Demo1234", DEMO_EMAIL);
    }

    private Tracker tracker(User user, String name, String unit, String icon, String color, String category,
                            double goal, GoalType type, double step) {
        Tracker t = new Tracker();
        t.setUser(user);
        t.setName(name);
        t.setUnit(unit);
        t.setIcon(icon);
        t.setColor(color);
        t.setCategory(category);
        t.setDailyGoal(goal);
        t.setGoalType(type);
        t.setStep(step);
        return trackerRepository.save(t);
    }

    private Entry entry(Tracker tracker, LocalDate date, double value) {
        Entry e = new Entry();
        e.setTracker(tracker);
        e.setDate(date);
        e.setValue(value);
        return e;
    }

    private static double round(double value, double step) {
        return Math.round(value / step) * step;
    }
}
