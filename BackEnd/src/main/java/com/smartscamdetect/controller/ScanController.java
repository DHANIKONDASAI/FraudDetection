package com.smartscamdetect.controller;

import com.smartscamdetect.dto.MessageScanRequest;
import com.smartscamdetect.dto.ScanResponse;
import com.smartscamdetect.dto.UrlScanRequest;
import com.smartscamdetect.entity.User;
import com.smartscamdetect.service.ScanService;
import com.smartscamdetect.util.SecurityUtils;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scans")
public class ScanController {

    @Autowired
    private ScanService scanService;

    @Autowired
    private SecurityUtils securityUtils;

    @PostMapping("/url")
    public ResponseEntity<ScanResponse> scanUrl(@Valid @RequestBody UrlScanRequest request) {
        User currentUser = securityUtils.getCurrentUser().orElse(null);
        ScanResponse response = scanService.scanUrl(request, currentUser);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/message")
    public ResponseEntity<ScanResponse> scanMessage(@Valid @RequestBody MessageScanRequest request) {
        User currentUser = securityUtils.getCurrentUser().orElse(null);
        ScanResponse response = scanService.scanMessage(request, currentUser);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<Page<ScanResponse>> getUserHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        User currentUser = securityUtils.getCurrentUser()
                .orElseThrow(() -> new org.springframework.security.access.AccessDeniedException("User not authenticated"));
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("scannedAt").descending());
        Page<ScanResponse> history = scanService.getUserScanHistory(currentUser, pageable);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/reports")
    public ResponseEntity<Page<ScanResponse>> searchReports(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String threatLevel,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<ScanResponse> reports = scanService.searchReports(query, threatLevel, pageable);
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/reports/{id}")
    public ResponseEntity<ScanResponse> getReportById(@PathVariable Long id) {
        ScanResponse report = scanService.getReportById(id);
        return ResponseEntity.ok(report);
    }
}
