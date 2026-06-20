package com.smartscamdetect.service;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class FakeJobDetectorTest {

    private final FakeJobDetector fakeJobDetector = new FakeJobDetector();

    @Test
    public void testSafeJobOffer() {
        FakeJobDetector.JobScanRequest request = new FakeJobDetector.JobScanRequest();
        request.title = "Software Engineer";
        request.description = "We are looking for a Java Developer with 3 years of experience. Must collaborate with other teams using Slack.";
        request.contactEmail = "careers@legitfirm.com";
        request.salaryInfo = "$80,000 per year";

        FakeJobDetector.JobAnalysisResult result = fakeJobDetector.analyzeJobOffer(request);
        assertEquals(0, result.score);
        assertEquals("LOW_RISK", result.threatLevel);
        assertTrue(result.reasons.isEmpty());
    }

    @Test
    public void testUpfrontFeesScam() {
        FakeJobDetector.JobScanRequest request = new FakeJobDetector.JobScanRequest();
        request.title = "Data Entry Operator";
        request.description = "Work from home. A refundable fee for a laptop setup package is required before starting training.";
        request.contactEmail = "careers@gmail.com";
        request.salaryInfo = "$50 per hour";

        FakeJobDetector.JobAnalysisResult result = fakeJobDetector.analyzeJobOffer(request);
        assertTrue(result.score >= 70);
        assertEquals("HIGH_RISK", result.threatLevel);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("Upfront payment request detected")));
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("Recruiter contact email uses a free domain")));
    }

    @Test
    public void testChatAppInterviewAndFreeEmail() {
        FakeJobDetector.JobScanRequest request = new FakeJobDetector.JobScanRequest();
        request.title = "Customer Support";
        request.description = "Interviews are conducted entirely through telegram. Immediate start.";
        request.contactEmail = "hr-rep@outlook.com";
        request.salaryInfo = "$25 per hour";

        FakeJobDetector.JobAnalysisResult result = fakeJobDetector.analyzeJobOffer(request);
        assertTrue(result.score >= 50);
        assertEquals("MEDIUM_RISK", result.threatLevel);
        assertTrue(result.reasons.stream().anyMatch(r -> r.contains("conducted entirely through mobile chat apps")));
    }
}
