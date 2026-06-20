package com.smartscamdetect.service;

import com.smartscamdetect.dto.AdminDashboardResponse;
import com.smartscamdetect.dto.UserDto;
import com.smartscamdetect.entity.ScamPattern;
import java.util.List;

public interface AdminService {
    AdminDashboardResponse getDashboardStats();

    // User CRUD
    List<UserDto> getAllUsers();
    void deleteUser(Long id);

    // ScamPattern CRUD
    List<ScamPattern> getAllScamPatterns();
    ScamPattern createScamPattern(ScamPattern pattern);
    ScamPattern updateScamPattern(Long id, ScamPattern patternDetails);
    void deleteScamPattern(Long id);
}
