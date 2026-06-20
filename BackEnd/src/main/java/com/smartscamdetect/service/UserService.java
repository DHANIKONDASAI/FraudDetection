package com.smartscamdetect.service;

import com.smartscamdetect.dto.AuthResponse;
import com.smartscamdetect.dto.UserRegisterRequest;
import com.smartscamdetect.dto.UserLoginRequest;
import com.smartscamdetect.entity.User;

public interface UserService {
    AuthResponse registerUser(UserRegisterRequest request);
    AuthResponse loginUser(UserLoginRequest request);
    User findByUsername(String username);
}
