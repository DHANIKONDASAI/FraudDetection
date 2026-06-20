package com.smartscamdetect.service;

import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.repository.ScamPatternRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ScamMessageAnalyzer {

    @Autowired
    private ScamPatternRepository scamPatternRepository;

    @Autowired
    private PhishingUrlDetector phishingUrlDetector;

    private static final Pattern URL_PATTERN = Pattern.compile(
            "(https?://[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6}(?:/[\\S]*)?)",
            Pattern.CASE_INSENSITIVE
    );

    // Common urgency cues
    private static final String[] URGENCY_TRIGGERS = {
            "act now", "immediate action", "action required", "suspended", 
            "unauthorized login", "expires in", "last warning", "compromised", 
            "security alert", "urgently", "block your account"
    };

    // Common financial/reward triggers
    private static final String[] FINANCIAL_TRIGGERS = {
            "lottery", "prize", "cash", "inheritance", "million dollars", 
            "claim your", "gift card", "won", "selected as winner", "funds transfer"
    };

    public static class MessageAnalysisResult {
        public int score;
        public List<String> reasons = new ArrayList<>();
        public List<String> extractedUrls = new ArrayList<>();
        public boolean hasUrgency = false;
        public boolean hasFinancialBait = false;
    }

    public MessageAnalysisResult analyzeMessage(String content, String type) {
        MessageAnalysisResult result = new MessageAnalysisResult();
        if (content == null || content.trim().isEmpty()) {
            result.score = 0;
            result.reasons.add("Empty content provided");
            return result;
        }

        int score = 0;
        String lowerContent = content.toLowerCase();

        // 1. Scan for Urgency Cues
        for (String trigger : URGENCY_TRIGGERS) {
            if (lowerContent.contains(trigger)) {
                result.hasUrgency = true;
                score += 20;
                result.reasons.add("Urgency pressure phrase detected: '" + trigger + "'");
                break; // add once
            }
        }

        // 2. Scan for Financial Bait
        for (String trigger : FINANCIAL_TRIGGERS) {
            if (lowerContent.contains(trigger)) {
                result.hasFinancialBait = true;
                score += 25;
                result.reasons.add("Financial or reward bait detected: '" + trigger + "'");
                break; // add once
            }
        }

        // 3. Scan for database-seeded scam keywords
        List<ScamPattern> keywords = scamPatternRepository.findByType("KEYWORD");
        for (ScamPattern keywordPattern : keywords) {
            String kw = keywordPattern.getPattern().toLowerCase();
            // Simple match or word boundary check
            if (lowerContent.contains(kw)) {
                score += keywordPattern.getRiskWeight();
                result.reasons.add("Matches registered scam keyword/phrase: '" + keywordPattern.getPattern() + "' (" + keywordPattern.getDescription() + ")");
            }
        }

        // 4. Extract and analyze embedded links
        Matcher matcher = URL_PATTERN.matcher(content);
        int linkCount = 0;
        int maxUrlScore = 0;

        while (matcher.find()) {
            String url = matcher.group();
            result.extractedUrls.add(url);
            linkCount++;

            // Analyze individual URL
            PhishingUrlDetector.DetectionResult urlResult = phishingUrlDetector.analyzeUrl(url);
            if (urlResult.score > maxUrlScore) {
                maxUrlScore = urlResult.score;
            }
            for (String urlReason : urlResult.reasons) {
                result.reasons.add("Embedded Link [" + url + "]: " + urlReason);
            }
        }

        if (linkCount > 0) {
            // Add URL risk score weight to overall score
            score += maxUrlScore;
            result.reasons.add("Message contains " + linkCount + " embedded link(s). Maximum links risk score: " + maxUrlScore);
            
            // Suspicious link + Urgency/Financial signals = strong scam indicators
            if (result.hasUrgency || result.hasFinancialBait) {
                score += 15;
                result.reasons.add("High correlation threat: message contains both action links and pressure/bait language");
            }
        }

        // Adjust scoring baseline for channel types if applicable
        if ("WHATSAPP".equalsIgnoreCase(type) || "SMS".equalsIgnoreCase(type)) {
            // SMS and WhatsApp scams typically use shorter URLs or direct redirects
            if (linkCount > 0) {
                score += 10;
                result.reasons.add("Mobile channel messaging channels (SMS/WhatsApp) with embedded links have heightened risk profile");
            }
        }

        result.score = Math.min(score, 100);
        return result;
    }
}
