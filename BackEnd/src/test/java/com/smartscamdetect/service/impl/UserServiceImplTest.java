package com.smartscamdetect.service.impl;

import com.smartscamdetect.dto.AuthResponse;
import com.smartscamdetect.dto.UserLoginRequest;
import com.smartscamdetect.dto.UserRegisterRequest;
import com.smartscamdetect.entity.Role;
import com.smartscamdetect.entity.User;
import com.smartscamdetect.exception.CustomException;
import com.smartscamdetect.exception.UnauthorizedException;
import com.smartscamdetect.repository.UserRepository;
import com.smartscamdetect.service.CustomUserDetailsService;
import com.smartscamdetect.util.JwtTokenUtil;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenUtil jwtTokenUtil;

    @Mock
    private CustomUserDetailsService userDetailsService;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    public void testRegisterUserSuccess() {
        UserRegisterRequest request = new UserRegisterRequest();
        request.setUsername("testuser");
        request.setEmail("test@example.com");
        request.setPassword("password123");
        request.setRole("USER");
        
        when(userRepository.existsByUsername("testuser")).thenReturn(false);
        when(userRepository.existsByEmail("test@example.com")).thenReturn(false);
        when(passwordEncoder.encode("password123")).thenReturn("encodedPassword");
        
        UserDetails userDetails = mock(UserDetails.class);
        when(userDetailsService.loadUserByUsername("testuser")).thenReturn(userDetails);
        when(jwtTokenUtil.generateToken(userDetails)).thenReturn("mockedToken");

        AuthResponse response = userService.registerUser(request);

        assertNotNull(response);
        assertEquals("testuser", response.getUsername());
        assertEquals("test@example.com", response.getEmail());
        assertEquals("USER", response.getRole());
        assertEquals("mockedToken", response.getToken());
        
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    public void testRegisterUserUsernameExists() {
        UserRegisterRequest request = new UserRegisterRequest();
        request.setUsername("testuser");
        request.setEmail("test@example.com");
        request.setPassword("password123");
        request.setRole("USER");
        
        when(userRepository.existsByUsername("testuser")).thenReturn(true);

        assertThrows(CustomException.class, () -> userService.registerUser(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    public void testLoginUserSuccess() {
        UserLoginRequest request = new UserLoginRequest();
        request.setUsername("testuser");
        request.setPassword("password123");
        
        UserDetails userDetails = mock(UserDetails.class);
        when(userDetails.getUsername()).thenReturn("testuser");
        when(userDetailsService.loadUserByUsername("testuser")).thenReturn(userDetails);
        
        User user = User.builder().username("testuser").email("test@example.com").role(Role.USER).build();
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(user));
        when(jwtTokenUtil.generateToken(userDetails)).thenReturn("mockedToken");

        AuthResponse response = userService.loginUser(request);

        assertNotNull(response);
        assertEquals("testuser", response.getUsername());
        assertEquals("mockedToken", response.getToken());
        
        verify(authenticationManager, times(1)).authenticate(any(UsernamePasswordAuthenticationToken.class));
    }

    @Test
    public void testLoginUserFailure() {
        UserLoginRequest request = new UserLoginRequest();
        request.setUsername("testuser");
        request.setPassword("wrongpassword");
        
        UserDetails userDetails = mock(UserDetails.class);
        when(userDetails.getUsername()).thenReturn("testuser");
        when(userDetailsService.loadUserByUsername("testuser")).thenReturn(userDetails);
        
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(UnauthorizedException.class, () -> userService.loginUser(request));
    }
}
