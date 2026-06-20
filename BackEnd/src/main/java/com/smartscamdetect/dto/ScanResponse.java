package com.smartscamdetect.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ScanResponse {
    private Long id;
    private String type;
    private String content;
    private String title;
    private Integer riskScore;
    private String threatLevel;
    private String explanation;
    private LocalDateTime createdAt;
}
