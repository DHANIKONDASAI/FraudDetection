package com.smartscamdetect.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserLoginRequest {

    @NotBlank(message = "Username or Email is required")
    private String username; // Can be username or email

    @NotBlank(message = "Password is required")
    private String password;
}
