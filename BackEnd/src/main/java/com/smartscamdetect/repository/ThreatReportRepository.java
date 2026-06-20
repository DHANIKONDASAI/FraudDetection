package com.smartscamdetect.repository;

import com.smartscamdetect.entity.ThreatReport;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Map;

@Repository
public interface ThreatReportRepository extends JpaRepository<ThreatReport, Long> {

    Page<ThreatReport> findByThreatLevel(String threatLevel, Pageable pageable);

    Page<ThreatReport> findByContentContainingIgnoreCaseOrTitleContainingIgnoreCase(String content, String title, Pageable pageable);

    @Query("SELECT r FROM ThreatReport r WHERE r.threatLevel = :threatLevel AND (LOWER(r.content) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(r.title) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<ThreatReport> findByThreatLevelAndSearchQuery(String threatLevel, String query, Pageable pageable);

    long countByThreatLevel(String threatLevel);

    List<ThreatReport> findTop5ByOrderByCreatedAtDesc();

    // Query for daily analytics (e.g. date vs count)
    // Works across MySQL. Formats DATE(created_at) and counts.
    @Query(value = "SELECT DATE(created_at) as scan_date, COUNT(*) as scan_count FROM threat_reports GROUP BY DATE(created_at) ORDER BY DATE(created_at) DESC LIMIT 7", nativeQuery = true)
    List<Map<String, Object>> getDailyAnalytics();
}
