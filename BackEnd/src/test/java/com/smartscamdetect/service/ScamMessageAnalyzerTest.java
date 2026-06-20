package com.smartscamdetect.service;

import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.repository.ScamPatternRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ScamMessageAnalyzerTest {

    @Mock
    private ScamPatternRepository scamPatternRepository;

    @Mock
    private PhishingUrlDetector phishingUrlDetector;

    @InjectMocks
    private ScamMessageAnalyzer scamMessageAnalyzer;

    @BeforeEach
    public void setUp() {
        // Mock default database keywords
        when(scamPatternRepository.findByType("KEYWORD")).thenReturn(Collections.singletonList(
                ScamPattern.builder().type("KEYWORD").pattern("lottery prize").riskWeight(45).description("Lottery wins").build()
        ));
    }

    @Test
    public void testSafeMessage() {
        ScamMessageAnalyzer.MessageAnalysisResult result = scamMessageAnalyzer.analyzeMessage("Hey, are we still meeting for dinner tonight?", "SMS");
        assertEquals(0, result.score);
        assertFalse(result.hasUrgency);
        assertFalse(result.hasFinancialBait);
        assertTrue(result.extractedUrls.isEmpty());
    }

    @Test
    public void testUrgencyAndFinancialBaitMessage() {
        ScamMessageAnalyzer.MessageAnalysisResult result = scamMessageAnalyzer.analyzeMessage("Urgent security alert: please act now to claim your gift card prize!", "WHATSAPP");
        assertTrue(result.score >= 45); // Urgency (20) + Financial (25)
        assertTrue(result.hasUrgency);
        assertTrue(result.hasFinancialBait);
    }

    @Test
    public void testKeywordMatch() {
        ScamMessageAnalyzer.MessageAnalysisResult result = scamMessageAnalyzer.analyzeMessage("You have won a lottery prize!", "SMS");
        assertTrue(result.score >= 45);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("Matches registered scam keyword/phrase")));
    }

    @Test
    public void testEmbeddedUrlScam() {
        String msg = "Your bank account is suspended. Verify here: https://fake-chase.net";
        
        PhishingUrlDetector.DetectionResult urlResult = new PhishingUrlDetector.DetectionResult();
        urlResult.score = 80;
        urlResult.host = "fake-chase.net";
        urlResult.reasons.add("Brand impersonation");
        
        when(phishingUrlDetector.analyzeUrl("https://fake-chase.net")).thenReturn(urlResult);

        ScamMessageAnalyzer.MessageAnalysisResult result = scamMessageAnalyzer.analyzeMessage(msg, "SMS");
        assertEquals(1, result.extractedUrls.size());
        assertEquals("https://fake-chase.net", result.extractedUrls.get(0));
        assertTrue(result.score >= 80);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("High correlation threat") || r.contains("Embedded Link")));
    }
}
