package com.smartscamdetect.repository;

import com.smartscamdetect.entity.ScamPattern;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ScamPatternRepository extends JpaRepository<ScamPattern, Long> {
    List<ScamPattern> findByType(String type);
    Optional<ScamPattern> findByPattern(String pattern);
}
