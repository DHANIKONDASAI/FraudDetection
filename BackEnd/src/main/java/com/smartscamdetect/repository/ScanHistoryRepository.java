package com.smartscamdetect.repository;

import com.smartscamdetect.entity.ScanHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ScanHistoryRepository extends JpaRepository<ScanHistory, Long> {
    Page<ScanHistory> findByUser_Id(Long userId, Pageable pageable);
    long countByUser_Id(Long userId);
}
