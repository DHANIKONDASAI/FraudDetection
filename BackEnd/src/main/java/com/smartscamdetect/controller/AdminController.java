package com.smartscamdetect.controller;

import com.smartscamdetect.dto.AdminDashboardResponse;
import com.smartscamdetect.dto.UserDto;
import com.smartscamdetect.entity.ScamPattern;
import com.smartscamdetect.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getDashboardStats() {
        AdminDashboardResponse stats = adminService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }

    // User management endpoints
    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok().build();
    }

    // Scam pattern management endpoints
    @GetMapping("/patterns")
    public ResponseEntity<List<ScamPattern>> getAllScamPatterns() {
        return ResponseEntity.ok(adminService.getAllScamPatterns());
    }

    @PostMapping("/patterns")
    public ResponseEntity<ScamPattern> createScamPattern(@Valid @RequestBody ScamPattern pattern) {
        return ResponseEntity.ok(adminService.createScamPattern(pattern));
    }

    @PutMapping("/patterns/{id}")
    public ResponseEntity<ScamPattern> updateScamPattern(@PathVariable Long id, @Valid @RequestBody ScamPattern pattern) {
        return ResponseEntity.ok(adminService.updateScamPattern(id, pattern));
    }

    @DeleteMapping("/patterns/{id}")
    public ResponseEntity<Void> deleteScamPattern(@PathVariable Long id) {
        adminService.deleteScamPattern(id);
        return ResponseEntity.ok().build();
    }
}
