package com.smartscamdetect.service;

import org.junit.jupiter.api.Test;
import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

public class AiExplanationEngineTest {

    private final AiExplanationEngine aiExplanationEngine = new AiExplanationEngine();

    @Test
    public void testHighRiskExplanation() {
        String explanation = aiExplanationEngine.generateExplanation(
                "URL", 95, "HIGH_RISK", Arrays.asList("Matches blacklisted suspicious domain", "Typosquatting brand name")
        );

        assertNotNull(explanation);
        assertTrue(explanation.contains("### 🛡️ Threat Analysis Report"));
        assertTrue(explanation.contains("Analysis Target Type**: `URL`"));
        assertTrue(explanation.contains("Calculated Risk Score**: `95 / 100`"));
        assertTrue(explanation.contains("HIGH RISK"));
        assertTrue(explanation.contains("WARNING: High probability of phishing"));
        assertTrue(explanation.contains("Matches blacklisted suspicious domain"));
        assertTrue(explanation.contains("DO NOT click"));
    }

    @Test
    public void testMediumRiskExplanation() {
        String explanation = aiExplanationEngine.generateExplanation(
                "SMS", 45, "MEDIUM_RISK", Collections.singletonList("Urgency phrase detected")
        );

        assertNotNull(explanation);
        assertTrue(explanation.contains("MEDIUM RISK"));
        assertTrue(explanation.contains("ATTENTION: Suspicious markers detected"));
        assertTrue(explanation.contains("Urgency phrase detected"));
    }

    @Test
    public void testLowRiskExplanation() {
        String explanation = aiExplanationEngine.generateExplanation(
                "URL", 10, "LOW_RISK", Collections.emptyList())
        ;

        assertNotNull(explanation);
        assertTrue(explanation.contains("LOW RISK"));
        assertTrue(explanation.contains("SAFE / LOW RISK"));
        assertTrue(explanation.contains("No immediate suspicious technical markers detected"));
    }
}
