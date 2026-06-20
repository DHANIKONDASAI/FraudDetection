package com.smartscamdetect.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "threat_reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ThreatReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String type; // e.g., URL, SMS, WHATSAPP, EMAIL, JOB_OFFER

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(length = 255)
    private String title;

    @Column(name = "risk_score", nullable = false)
    private Integer riskScore; // 0 to 100

    @Column(name = "threat_level", nullable = false, length = 20)
    private String threatLevel; // LOW_RISK, MEDIUM_RISK, HIGH_RISK

    @Column(columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
