package com.smartscamdetect.controller;

import com.smartscamdetect.service.FakeJobDetector;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/scans")
public class FakeJobController {

    @Autowired
    private FakeJobDetector fakeJobDetector;

    @PostMapping("/job-offer")
    public ResponseEntity<Map<String, Object>> scanJobOffer(@RequestBody FakeJobDetector.JobScanRequest request) {
        if (request.description == null || request.description.trim().isEmpty()) {
            Map<String, Object> errResponse = new HashMap<>();
            errResponse.put("error", "Job description is required");
            return ResponseEntity.badRequest().body(errResponse);
        }

        FakeJobDetector.JobAnalysisResult result = fakeJobDetector.analyzeJobOffer(request);

        Map<String, Object> response = new HashMap<>();
        response.put("title", request.title);
        response.put("riskScore", result.score);
        response.put("threatLevel", result.threatLevel);
        response.put("reasons", result.reasons);
        response.put("verdict", result.score >= 70 ? "FAKE_JOB_FRAUD" : (result.score >= 30 ? "SUSPICIOUS" : "LEGITIMATE"));
        response.put("timestamp", System.currentTimeMillis());

        return ResponseEntity.ok(response);
    }
}
