package com.smartscamdetect.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "scam_patterns")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScamPattern {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 50)
    private String type; // KEYWORD, REGEX, DOMAIN

    @Column(nullable = false, unique = true, length = 255)
    private String pattern;

    @Column(name = "risk_weight", nullable = false)
    private Integer riskWeight;

    @Column(length = 255)
    private String description;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
