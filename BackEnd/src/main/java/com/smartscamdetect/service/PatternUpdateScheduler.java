package com.smartscamdetect.service;

import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.repository.ScamPatternRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class PatternUpdateScheduler {

    private static final Logger log = LoggerFactory.getLogger(PatternUpdateScheduler.class);

    @Autowired
    private ScamPatternRepository scamPatternRepository;

    // Execute daily at midnight to update active threat pattern list
    @Scheduled(cron = "0 0 0 * * ?")
    public void fetchScheduledScamPatterns() {
        log.info("Starting scheduled background scam pattern synchronization feed...");

        // Mock external threat intelligence feed returning fresh threat indicators
        List<ScamPattern> externalThreatFeed = Arrays.asList(
                new ScamPattern(null, "DOMAIN", "verify-bankofamerica-alert.com", 95, "New BoA Phishing Domain", null),
                new ScamPattern(null, "DOMAIN", "secure-chase-update.net", 95, "New Chase Phishing Domain", null),
                new ScamPattern(null, "KEYWORD", "verify your ssn immediately", 45, "SSN phishing pattern", null),
                new ScamPattern(null, "KEYWORD", "cryptocurrency investment reward", 40, "Crypto deposit scam", null)
        );

        int addedCount = 0;
        for (ScamPattern pattern : externalThreatFeed) {
            if (scamPatternRepository.findByPattern(pattern.getPattern()).isEmpty()) {
                scamPatternRepository.save(pattern);
                addedCount++;
            }
        }

        log.info("Background synchronization finished. Inserted {} new threat indicators into database.", addedCount);
    }
}
