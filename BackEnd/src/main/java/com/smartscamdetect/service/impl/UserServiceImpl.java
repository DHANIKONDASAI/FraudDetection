package com.smartscamdetect.service.impl;

import com.smartscamdetect.dto.AuthResponse;
import com.smartscamdetect.dto.UserLoginRequest;
import com.smartscamdetect.dto.UserRegisterRequest;
import com.smartscamdetect.entity.Role;
import com.smartscamdetect.entity.User;
import com.smartscamdetect.exception.CustomException;
import com.smartscamdetect.exception.ResourceNotFoundException;
import com.smartscamdetect.exception.UnauthorizedException;
import com.smartscamdetect.repository.UserRepository;
import com.smartscamdetect.service.CustomUserDetailsService;
import com.smartscamdetect.service.UserService;
import com.smartscamdetect.util.JwtTokenUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Override
    @Transactional
    public AuthResponse registerUser(UserRegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new CustomException("Username is already taken");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new CustomException("Email is already registered");
        }

        Role userRole = Role.USER;
        if (request.getRole() != null) {
            try {
                userRole = Role.valueOf(request.getRole().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new CustomException("Invalid Role: must be USER or ADMIN");
            }
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(userRole)
                .build();

        userRepository.save(user);

        // Generate Token directly after registration
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtTokenUtil.generateToken(userDetails);

        return AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().name())
                .build();
    }

    @Override
    public AuthResponse loginUser(UserLoginRequest request) {
        try {
            // Load user details first to support username or email logins
            UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());

            // Perform active authentication
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(userDetails.getUsername(), request.getPassword())
            );

            // Fetch base user entity for output mapping
            User user = userRepository.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            String token = jwtTokenUtil.generateToken(userDetails);

            return AuthResponse.builder()
                    .token(token)
                    .username(user.getUsername())
                    .email(user.getEmail())
                    .role(user.getRole().name())
                    .build();

        } catch (AuthenticationException e) {
            throw new UnauthorizedException("Invalid username/email or password");
        }
    }

    @Override
    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));
    }
}
