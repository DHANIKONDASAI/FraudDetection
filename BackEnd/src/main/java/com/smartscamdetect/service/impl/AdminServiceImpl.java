package com.smartscamdetect.service.impl;

import com.smartscamdetect.dto.AdminDashboardResponse;
import com.smartscamdetect.dto.ScanResponse;
import com.smartscamdetect.dto.UserDto;
import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.entity.ThreatReport;
import com.smartscamdetect.entity.User;
import com.smartscamdetect.exception.ResourceNotFoundException;
import com.smartscamdetect.repository.ScamPatternRepository;
import com.smartscamdetect.repository.ThreatReportRepository;
import com.smartscamdetect.repository.UserRepository;
import com.smartscamdetect.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ThreatReportRepository threatReportRepository;

    @Autowired
    private ScamPatternRepository scamPatternRepository;

    @Override
    public AdminDashboardResponse getDashboardStats() {
        long totalUsers = userRepository.count();
        long totalScans = threatReportRepository.count();
        long highRiskScans = threatReportRepository.countByThreatLevel("HIGH_RISK");

        List<ThreatReport> recentThreatEntities = threatReportRepository.findTop5ByOrderByCreatedAtDesc();
        List<ScanResponse> recentThreats = recentThreatEntities.stream()
                .map(report -> ScanResponse.builder()
                        .id(report.getId())
                        .type(report.getType())
                        .content(report.getContent())
                        .title(report.getTitle())
                        .riskScore(report.getRiskScore())
                        .threatLevel(report.getThreatLevel())
                        .explanation(report.getExplanation())
                        .createdAt(report.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        List<Map<String, Object>> dailyAnalytics = threatReportRepository.getDailyAnalytics();

        return AdminDashboardResponse.builder()
                .totalUsers(totalUsers)
                .totalScans(totalScans)
                .highRiskScans(highRiskScans)
                .recentThreats(recentThreats)
                .dailyAnalytics(dailyAnalytics)
                .build();
    }

    @Override
    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(user -> UserDto.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .email(user.getEmail())
                        .role(user.getRole().name())
                        .createdAt(user.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        userRepository.delete(user);
    }

    @Override
    public List<ScamPattern> getAllScamPatterns() {
        return scamPatternRepository.findAll();
    }

    @Override
    @Transactional
    public ScamPattern createScamPattern(ScamPattern pattern) {
        return scamPatternRepository.save(pattern);
    }

    @Override
    @Transactional
    public ScamPattern updateScamPattern(Long id, ScamPattern patternDetails) {
        ScamPattern pattern = scamPatternRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scam pattern not found with id: " + id));
        pattern.setType(patternDetails.getType());
        pattern.setPattern(patternDetails.getPattern());
        pattern.setRiskWeight(patternDetails.getRiskWeight());
        pattern.setDescription(patternDetails.getDescription());
        return scamPatternRepository.save(pattern);
    }

    @Override
    @Transactional
    public void deleteScamPattern(Long id) {
        ScamPattern pattern = scamPatternRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scam pattern not found with id: " + id));
        scamPatternRepository.delete(pattern);
    }
}
