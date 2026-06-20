package com.smartscamdetect.controller;

import com.smartscamdetect.service.AiExplanationEngine;
import com.smartscamdetect.service.PhishingUrlDetector;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/public/extension")
public class BrowserExtensionController {

    @Autowired
    private PhishingUrlDetector phishingUrlDetector;

    @Autowired
    private AiExplanationEngine aiExplanationEngine;

    @GetMapping("/scan")
    public ResponseEntity<Map<String, Object>> scanUrl(@RequestParam String url) {
        PhishingUrlDetector.DetectionResult result = phishingUrlDetector.analyzeUrl(url);
        
        String threatLevel;
        if (result.score >= 70) {
            threatLevel = "HIGH_RISK";
        } else if (result.score >= 30) {
            threatLevel = "MEDIUM_RISK";
        } else {
            threatLevel = "LOW_RISK";
        }

        String explanation = aiExplanationEngine.generateExplanation("URL", result.score, threatLevel, result.reasons);

        Map<String, Object> response = new HashMap<>();
        response.put("url", url);
        response.put("riskScore", result.score);
        response.put("threatLevel", threatLevel);
        response.put("verdict", result.score >= 70 ? "BLOCKED" : (result.score >= 30 ? "SUSPICIOUS" : "SAFE"));
        response.put("reasons", result.reasons);
        response.put("explanation", explanation);
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }
}
