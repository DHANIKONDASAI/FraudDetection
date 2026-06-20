package com.smartscamdetect.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AdminDashboardResponse {
    private long totalUsers;
    private long totalScans;
    private long highRiskScans;
    private List<ScanResponse> recentThreats;
    private List<Map<String, Object>> dailyAnalytics;
}
