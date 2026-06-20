package com.smartscamdetect.service;

import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.repository.ScamPatternRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PhishingUrlDetectorTest {

    @Mock
    private ScamPatternRepository scamPatternRepository;

    @InjectMocks
    private PhishingUrlDetector phishingUrlDetector;

    @BeforeEach
    public void setUp() {
        // Mock default behavior of database domain patterns
        when(scamPatternRepository.findByType("DOMAIN")).thenReturn(Arrays.asList(
                ScamPattern.builder().type("DOMAIN").pattern("paypal-secure-update.net").riskWeight(95).description("Fake PayPal").build()
        ));
        when(scamPatternRepository.findByType("KEYWORD")).thenReturn(Arrays.asList(
                ScamPattern.builder().type("KEYWORD").pattern("verify").riskWeight(30).description("Identity check").build()
        ));
    }

    @Test
    public void testSafeUrl() {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl("https://google.com");
        assertEquals(0, result.score);
        assertTrue(result.reasons.isEmpty());
        assertEquals("google.com", result.host);
    }

    @Test
    public void testBlacklistedDomain() {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl("https://paypal-secure-update.net");
        assertTrue(result.score >= 95);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("Matches blacklisted suspicious domain")));
    }

    @Test
    public void testTyposquatting() {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl("https://paypal-login-secure.xyz");
        assertTrue(result.score >= 40);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("Typosquatting")));
    }

    @Test
    public void testRawIpAddress() {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl("http://192.168.1.1");
        assertTrue(result.score >= 45);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("contains raw IP address")));
    }

    @Test
    public void testHomographAttack() {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl("https://paypa1-security.com");
        assertTrue(result.score >= 35);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("Visual homograph mimicry")));
    }

    @Test
    public void testUserInfoAndPasswordPattern() {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl("https://user:password@scam-site.com");
        assertTrue(result.score >= 50);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("user information credentials")));
    }

    @Test
    public void testExcessiveSubdomains() {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl("https://secure.verify.login.paypal.net.scam-site.com");
        assertTrue(result.score >= 20);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("Excessive number of subdomains")));
    }
}
