package com.smartscamdetect.service;

import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class FakeJobDetector {

    public static class JobScanRequest {
        public String title;
        public String description;
        public String contactEmail;
        public String salaryInfo;
    }

    public static class JobAnalysisResult {
        public int score;
        public String threatLevel;
        public List<String> reasons = new ArrayList<>();
    }

    // Upfront fees trigger keywords
    private static final String[] UPFRONT_FEE_TRIGGERS = {
            "refundable fee", "security deposit", "buy equipment", "laptop package", 
            "upfront payment", "purchase credentials", "training fee", "deposit required",
            "activation fee", "application fee"
    };

    // Suspicious communications
    private static final String[] CHANNELS = {
            "telegram", "whatsapp interview", "signal app", "google chat interview", 
            "direct message chat", "kik messenger"
    };

    public JobAnalysisResult analyzeJobOffer(JobScanRequest request) {
        JobAnalysisResult result = new JobAnalysisResult();
        int score = 0;

        String description = request.description != null ? request.description.toLowerCase() : "";
        String title = request.title != null ? request.title.toLowerCase() : "";
        String salary = request.salaryInfo != null ? request.salaryInfo.toLowerCase() : "";
        String email = request.contactEmail != null ? request.contactEmail.toLowerCase() : "";

        // 1. Upfront Payment check (extremely high risk)
        for (String trigger : UPFRONT_FEE_TRIGGERS) {
            if (description.contains(trigger)) {
                score += 40;
                result.reasons.add("Upfront payment request detected: '" + trigger + "'. Legitimate jobs never ask for fees or equipment deposits.");
                break; // add once
            }
        }

        // 2. Unrealistic salary/work requirements
        if (description.contains("no experience") || description.contains("simple typing") || description.contains("data entry")) {
            if (salary.contains("hour") || salary.contains("week") || salary.contains("$")) {
                if (salary.contains("50") || salary.contains("100") || salary.contains("1000") || salary.contains("5000")) {
                    score += 30;
                    result.reasons.add("High salary mismatch relative to low-skill requirements (e.g., typing/data entry for high rates).");
                }
            }
        }

        // 3. Email domain checks
        if (!email.isEmpty()) {
            if (email.endsWith("@gmail.com") || email.endsWith("@yahoo.com") || email.endsWith("@outlook.com") 
                || email.endsWith("@hotmail.com") || email.endsWith("@aol.com") || email.endsWith("@mail.ru")) {
                score += 30;
                result.reasons.add("Recruiter contact email uses a free domain (" + email + ") instead of a verified corporate domain.");
            }
        }

        // 4. Suspicious messaging communication channels
        for (String channel : CHANNELS) {
            if (description.contains(channel)) {
                score += 25;
                result.reasons.add("Interviews conducted entirely through mobile chat apps (" + channel + ") instead of formal meeting tools.");
                break;
            }
        }

        // 5. Generic, urgent hooks
        if (description.contains("immediate start") && (description.contains("earn money quickly") || description.contains("easy job"))) {
            score += 15;
            result.reasons.add("Uses get-rich-quick bait with immediate starting demands.");
        }

        result.score = Math.min(score, 100);
        if (result.score >= 70) {
            result.threatLevel = "HIGH_RISK";
        } else if (result.score >= 30) {
            result.threatLevel = "MEDIUM_RISK";
        } else {
            result.threatLevel = "LOW_RISK";
        }

        return result;
    }
}
