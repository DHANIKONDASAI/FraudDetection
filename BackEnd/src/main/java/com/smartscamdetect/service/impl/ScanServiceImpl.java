package com.smartscamdetect.service.impl;

import com.smartscamdetect.dto.MessageScanRequest;
import com.smartscamdetect.dto.ScanResponse;
import com.smartscamdetect.dto.UrlScanRequest;
import com.smartscamdetect.entity.ScanHistory;
import com.smartscamdetect.entity.ThreatReport;
import com.smartscamdetect.entity.User;
import com.smartscamdetect.exception.ResourceNotFoundException;
import com.smartscamdetect.repository.ScanHistoryRepository;
import com.smartscamdetect.repository.ThreatReportRepository;
import com.smartscamdetect.service.AiExplanationEngine;
import com.smartscamdetect.service.PhishingUrlDetector;
import com.smartscamdetect.service.ScamMessageAnalyzer;
import com.smartscamdetect.service.ScanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;

@Service
public class ScanServiceImpl implements ScanService {

    @Autowired
    private PhishingUrlDetector phishingUrlDetector;

    @Autowired
    private ScamMessageAnalyzer scamMessageAnalyzer;

    @Autowired
    private AiExplanationEngine aiExplanationEngine;

    @Autowired
    private ThreatReportRepository threatReportRepository;

    @Autowired
    private ScanHistoryRepository scanHistoryRepository;

    @Override
    @Transactional
    public ScanResponse scanUrl(UrlScanRequest request, User currentUser) {
        PhishingUrlDetector.DetectionResult detResult = phishingUrlDetector.analyzeUrl(request.getUrl());
        String threatLevel = getThreatLevelFromScore(detResult.score);
        
        String explanation = aiExplanationEngine.generateExplanation(
                "URL", detResult.score, threatLevel, detResult.reasons
        );

        String title = "URL Scan: " + (detResult.host.isEmpty() ? "unknown" : detResult.host);

        ThreatReport report = ThreatReport.builder()
                .type("URL")
                .content(request.getUrl())
                .title(title)
                .riskScore(detResult.score)
                .threatLevel(threatLevel)
                .explanation(explanation)
                .user(currentUser)
                .build();

        report = threatReportRepository.save(report);

        if (currentUser != null) {
            ScanHistory history = ScanHistory.builder()
                    .user(currentUser)
                    .threatReport(report)
                    .build();
            scanHistoryRepository.save(history);
        }

        return mapToScanResponse(report);
    }

    @Override
    @Transactional
    public ScanResponse scanMessage(MessageScanRequest request, User currentUser) {
        ScamMessageAnalyzer.MessageAnalysisResult analysisResult = scamMessageAnalyzer.analyzeMessage(
                request.getContent(), request.getType()
        );
        String threatLevel = getThreatLevelFromScore(analysisResult.score);

        String explanation = aiExplanationEngine.generateExplanation(
                request.getType().toUpperCase(), analysisResult.score, threatLevel, analysisResult.reasons
        );

        String textPreview = request.getContent().length() > 30 
                ? request.getContent().substring(0, 27) + "..." 
                : request.getContent();
        String title = request.getType().toUpperCase() + " Scan: " + textPreview;

        ThreatReport report = ThreatReport.builder()
                .type(request.getType().toUpperCase())
                .content(request.getContent())
                .title(title)
                .riskScore(analysisResult.score)
                .threatLevel(threatLevel)
                .explanation(explanation)
                .user(currentUser)
                .build();

        report = threatReportRepository.save(report);

        if (currentUser != null) {
            ScanHistory history = ScanHistory.builder()
                    .user(currentUser)
                    .threatReport(report)
                    .build();
            scanHistoryRepository.save(history);
        }

        return mapToScanResponse(report);
    }

    @Override
    public Page<ScanResponse> getUserScanHistory(User currentUser, Pageable pageable) {
        Page<ScanHistory> historyPage = scanHistoryRepository.findByUser_Id(currentUser.getId(), pageable);
        return historyPage.map(history -> mapToScanResponse(history.getThreatReport()));
    }

    @Override
    public Page<ScanResponse> searchReports(String query, String threatLevel, Pageable pageable) {
        Page<ThreatReport> reportsPage;
        
        boolean hasQuery = query != null && !query.trim().isEmpty();
        boolean hasThreatLevel = threatLevel != null && !threatLevel.trim().isEmpty();

        if (hasQuery && hasThreatLevel) {
            reportsPage = threatReportRepository.findByThreatLevelAndSearchQuery(threatLevel, query, pageable);
        } else if (hasQuery) {
            reportsPage = threatReportRepository.findByContentContainingIgnoreCaseOrTitleContainingIgnoreCase(query, query, pageable);
        } else if (hasThreatLevel) {
            reportsPage = threatReportRepository.findByThreatLevel(threatLevel, pageable);
        } else {
            reportsPage = threatReportRepository.findAll(pageable);
        }

        return reportsPage.map(this::mapToScanResponse);
    }

    @Override
    public ScanResponse getReportById(Long id) {
        ThreatReport report = threatReportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Threat report not found with id: " + id));
        return mapToScanResponse(report);
    }

    private String getThreatLevelFromScore(int score) {
        if (score >= 70) {
            return "HIGH_RISK";
        } else if (score >= 30) {
            return "MEDIUM_RISK";
        } else {
            return "LOW_RISK";
        }
    }

    private ScanResponse mapToScanResponse(ThreatReport report) {
        return ScanResponse.builder()
                .id(report.getId())
                .type(report.getType())
                .content(report.getContent())
                .title(report.getTitle())
                .riskScore(report.getRiskScore())
                .threatLevel(report.getThreatLevel())
                .explanation(report.getExplanation())
                .createdAt(report.getCreatedAt())
                .build();
    }
}
