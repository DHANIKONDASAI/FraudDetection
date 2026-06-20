package com.smartscamdetect.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartscamdetect.config.TestRedisConfig;
import com.smartscamdetect.dto.UserLoginRequest;
import com.smartscamdetect.dto.UserRegisterRequest;
import com.smartscamdetect.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(TestRedisConfig.class)
@Transactional
public class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    public void setup() {
        userRepository.deleteAll();
    }

    @Test
    public void testFullAuthLifecycle() throws Exception {
        // 1. Register User
        UserRegisterRequest regRequest = new UserRegisterRequest();
        regRequest.setUsername("newuser");
        regRequest.setEmail("new@example.com");
        regRequest.setPassword("password123");
        regRequest.setRole("USER");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(regRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("newuser"))
                .andExpect(jsonPath("$.email").value("new@example.com"))
                .andExpect(jsonPath("$.token").isNotEmpty());

        // 2. Login with registered user
        UserLoginRequest loginRequest = new UserLoginRequest();
        loginRequest.setUsername("newuser");
        loginRequest.setPassword("password123");

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("newuser"))
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    public void testRegisterDuplicateUsername() throws Exception {
        UserRegisterRequest regRequest1 = new UserRegisterRequest();
        regRequest1.setUsername("dupuser");
        regRequest1.setEmail("dup1@example.com");
        regRequest1.setPassword("password123");
        regRequest1.setRole("USER");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(regRequest1)))
                .andExpect(status().isOk());

        UserRegisterRequest regRequest2 = new UserRegisterRequest();
        regRequest2.setUsername("dupuser");
        regRequest2.setEmail("dup2@example.com");
        regRequest2.setPassword("password123");
        regRequest2.setRole("USER");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(regRequest2)))
                .andExpect(status().isBadRequest());
    }
}
