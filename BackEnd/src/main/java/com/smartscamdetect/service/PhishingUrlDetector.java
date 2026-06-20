package com.smartscamdetect.service;

import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.repository.ScamPatternRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.*;

@Service
public class PhishingUrlDetector {

    @Autowired
    private ScamPatternRepository scamPatternRepository;

    private static final List<String> POPULAR_BRANDS = Arrays.asList(
            "paypal", "google", "netflix", "microsoft", "apple", "amazon", 
            "facebook", "instagram", "linkedin", "twitter", "yahoo", "ebay", "chase", "bankofamerica"
    );

    private static final List<String> LEGITIMATE_DOMAINS = Arrays.asList(
            "paypal.com", "google.com", "netflix.com", "microsoft.com", "apple.com", "amazon.com",
            "facebook.com", "instagram.com", "linkedin.com", "twitter.com", "yahoo.com", "ebay.com",
            "chase.com", "bankofamerica.com"
    );

    public static class DetectionResult {
        public int score;
        public List<String> reasons = new ArrayList<>();
        public String host = "";
    }

    public DetectionResult analyzeUrl(String urlStr) {
        DetectionResult result = new DetectionResult();
        if (urlStr == null || urlStr.trim().isEmpty()) {
            result.score = 0;
            result.reasons.add("Empty URL provided");
            return result;
        }

        // Clean URL prefix if missing scheme
        if (!urlStr.startsWith("http://") && !urlStr.startsWith("https://")) {
            urlStr = "https://" + urlStr;
        }

        URI uri;
        try {
            uri = new URI(urlStr);
        } catch (URISyntaxException e) {
            result.score = 80;
            result.reasons.add("Invalid URL format (unable to parse URI structural tokens)");
            return result;
        }

        String host = uri.getHost();
        if (host == null) {
            result.score = 70;
            result.reasons.add("Missing host name in URL");
            return result;
        }
        result.host = host;
        host = host.toLowerCase();

        int score = 0;

        // 1. Database Domain Blacklist Check
        List<ScamPattern> domains = scamPatternRepository.findByType("DOMAIN");
        for (ScamPattern domainPattern : domains) {
            String blacklisted = domainPattern.getPattern().toLowerCase();
            if (host.equals(blacklisted) || host.endsWith("." + blacklisted)) {
                score += domainPattern.getRiskWeight();
                result.reasons.add("Matches blacklisted suspicious domain: " + domainPattern.getPattern() + " (" + domainPattern.getDescription() + ")");
            }
        }

        // 2. IP Address in Host Check
        if (host.matches("^\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}$")) {
            score += 45;
            result.reasons.add("URL contains raw IP address instead of domain name");
        }

        // 3. User Authentication Trick Check (e.g. http://user:pass@domain)
        if (uri.getUserInfo() != null) {
            score += 50;
            result.reasons.add("URL contains user information credentials (redirection exploit pattern)");
        }

        // 4. Port Number check
        if (uri.getPort() != -1 && uri.getPort() != 80 && uri.getPort() != 443) {
            score += 20;
            result.reasons.add("Non-standard port detected: " + uri.getPort());
        }

        // 5. Typosquatting / Brand Imitation Checks
        for (String brand : POPULAR_BRANDS) {
            if (host.contains(brand)) {
                // Check if it is a legitimate domain
                boolean isLegit = false;
                for (String legit : LEGITIMATE_DOMAINS) {
                    if (host.equals(legit) || host.endsWith("." + legit)) {
                        isLegit = true;
                        break;
                    }
                }
                if (!isLegit) {
                    score += 40;
                    result.reasons.add("Typosquatting: Domain contains the brand name '" + brand + "' but is not the official domain");
                }
            }
        }

        // 6. Character Mimic (Homograph attacks check)
        // Check for '0' inside names mimicking 'o', '1' mimicking 'l' or 'i'
        if (host.contains("g00g") || host.contains("paypa1") || host.contains("netf1ix") || host.contains("secures-")) {
            score += 35;
            result.reasons.add("Visual homograph mimicry detected (swapped characters, e.g., '0' for 'o' or '1' for 'l')");
        }

        // 7. Excessive Subdomains (Path complexity check)
        String[] parts = host.split("\\.");
        if (parts.length > 4) {
            score += 20;
            result.reasons.add("Excessive number of subdomains (" + parts.length + "), typical of phishing campaign routing");
        }

        // 8. Keyword Matching in path/subdomains from Database Scam Patterns
        List<ScamPattern> keywords = scamPatternRepository.findByType("KEYWORD");
        String fullPath = uri.toString().toLowerCase();
        for (ScamPattern kwPattern : keywords) {
            String keyword = kwPattern.getPattern().toLowerCase();
            if (fullPath.contains(keyword)) {
                score += kwPattern.getRiskWeight() / 2; // path match has slightly lower weight than content match
                result.reasons.add("Suspicious keyword found in URL path: '" + kwPattern.getPattern() + "'");
            }
        }

        // Cap score at 100
        result.score = Math.min(score, 100);
        return result;
    }
}
