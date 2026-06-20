package com.smartscamdetect.config;

import com.smartscamdetect.entity.Role;
import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.entity.User;
import com.smartscamdetect.repository.ScamPatternRepository;
import com.smartscamdetect.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSeeder.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ScamPatternRepository scamPatternRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        seedAdminUser();
        seedScamPatterns();
    }

    private void seedAdminUser() {
        User admin = userRepository.findByUsername("admin").orElse(null);
        if (admin == null) {
            log.info("No admin user found. Seeding default system administrator account...");
            admin = User.builder()
                    .username("admin")
                    .email("admin@smartscamdetect.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);
            log.info("Default admin user created successfully.");
        } else {
            log.info("Admin user already exists. Force resetting password to default 'admin123' to guarantee credentials...");
            admin.setPassword(passwordEncoder.encode("admin123"));
            userRepository.save(admin);
        }
    }

    private void seedScamPatterns() {
        if (scamPatternRepository.count() == 0) {
            log.info("Scam patterns database is empty. Seeding default phishing and threat indicators...");
            List<ScamPattern> patterns = Arrays.asList(
                ScamPattern.builder().type("KEYWORD").pattern("lottery prize").riskWeight(45).description("Lottery winning announcements").build(),
                ScamPattern.builder().type("KEYWORD").pattern("claim your prize").riskWeight(45).description("Prize claiming message").build(),
                ScamPattern.builder().type("KEYWORD").pattern("verify your identity").riskWeight(30).description("Identity verification request").build(),
                ScamPattern.builder().type("KEYWORD").pattern("urgent action").riskWeight(35).description("Urgent action pressure pattern").build(),
                ScamPattern.builder().type("KEYWORD").pattern("account suspended").riskWeight(40).description("Suspension warnings").build(),
                ScamPattern.builder().type("KEYWORD").pattern("bank verification").riskWeight(40).description("Bank detail confirmation request").build(),
                ScamPattern.builder().type("KEYWORD").pattern("gift card").riskWeight(25).description("Free gift card bait").build(),
                ScamPattern.builder().type("KEYWORD").pattern("whatsapp verification code").riskWeight(50).description("WhatsApp hijacking bait").build(),
                ScamPattern.builder().type("KEYWORD").pattern("work from home salary").riskWeight(35).description("Fake remote jobs").build(),
                ScamPattern.builder().type("KEYWORD").pattern("deposit required").riskWeight(40).description("Upfront fee request").build(),
                ScamPattern.builder().type("DOMAIN").pattern("paypal-secure-update.net").riskWeight(95).description("Fake PayPal phishing domain").build(),
                ScamPattern.builder().type("DOMAIN").pattern("secure-g00gle.com").riskWeight(95).description("Fake Google authentication domain").build(),
                ScamPattern.builder().type("DOMAIN").pattern("support-netflix-billing.com").riskWeight(90).description("Fake Netflix billing domain").build()
            );
            scamPatternRepository.saveAll(patterns);
            log.info("Successfully seeded {} default threat patterns.", patterns.size());
        }
    }
}
