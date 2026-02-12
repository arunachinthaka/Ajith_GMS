package com.aruna.gms.service;


import com.aruna.gms.dto.AuthRequest;
import com.aruna.gms.dto.AuthResponse;
import com.aruna.gms.dto.RegisterRequest;
import com.aruna.gms.model.LoginLog;
import com.aruna.gms.model.User;
import com.aruna.gms.repository.LoginLogRepository;
import com.aruna.gms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {


    private final UserRepository userRepository;
    private final LoginLogRepository loginLogRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManagerBuilder authenticationManagerBuilder;
    private final AuthenticationManager authenticationManager;


    /**
     * REGISTER NEW USER
     */
    public String register(RegisterRequest request) {
        // 1. Validation Logic
        if (userRepository.existsByUsername(request.getUsername())) {
            // We throw an exception for the "Unsuccessful" case
            throw new RuntimeException("Username '" + request.getUsername() + "' is already taken");
        }

        // 2. Creation Logic
        var user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .fullName(request.getFullName())
                .telephone(request.getTelephone())
                .role(request.getRole())
                .isActive(true)
                .build();

        userRepository.save(user);

        // 3. Return the Success string
        return "User registered successfully";
    }

    /**
     * LOGIN USER
     */

    public AuthResponse authenticate(AuthRequest request, String ipAddress, String userAgent) {
        // 1. Verify credentials
        // If password/username is wrong, this line throws BadCredentialsException
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        // 2. Find user (If we reach here, authentication was successful)
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User data not found after authentication"));

        // 3. Record Login Activity
        updateLoginMetadata(user, ipAddress, userAgent);

        // 4. Generate Token
        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .username(user.getUsername())
                .role(user.getRole())
                .build();
    }
    private void updateLoginMetadata(User user, String ip, String agent) {
        // Update User table
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        // Save to LoginLog table
        LoginLog log = LoginLog.builder()
                .user(user)
                .loginTime(LocalDateTime.now())
                .ipAddress(ip)
                .userAgent(agent)
                .build();
        loginLogRepository.save(log);
    }
}