package com.smartscamdetect.service;

import com.smartscamdetect.dto.MessageScanRequest;
import com.smartscamdetect.dto.ScanResponse;
import com.smartscamdetect.dto.UrlScanRequest;
import com.smartscamdetect.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ScanService {
    ScanResponse scanUrl(UrlScanRequest request, User currentUser);
    ScanResponse scanMessage(MessageScanRequest request, User currentUser);
    Page<ScanResponse> getUserScanHistory(User currentUser, Pageable pageable);
    Page<ScanResponse> searchReports(String query, String threatLevel, Pageable pageable);
    ScanResponse getReportById(Long id);
}
