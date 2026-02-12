package com.aruna.gms.controller;

import com.aruna.gms.dto.AuthRequest;
import com.aruna.gms.dto.AuthResponse;
import com.aruna.gms.dto.MessageResponse;
import com.aruna.gms.dto.RegisterRequest;
import com.aruna.gms.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            String result = authService.register(request);
            // Success Case: HTTP 200
            return ResponseEntity.ok(new MessageResponse(result));
        } catch (RuntimeException e) {
            // Failure Case: HTTP 400 with the error message from the service
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody AuthRequest request,
            HttpServletRequest httpRequest
    ) {
        try {
            String ip = httpRequest.getRemoteAddr();
            String userAgent = httpRequest.getHeader("User-Agent");

            AuthResponse response = authService.authenticate(request, ip, userAgent);
            return ResponseEntity.ok(response);

        } catch (org.springframework.security.core.AuthenticationException e) {
            // This catches "Bad Credentials", "Account Locked", "Disabled", etc.
            return ResponseEntity.status(401)
                    .body(new MessageResponse("Invalid username or password"));
        } catch (Exception e) {
            // Catches any other unexpected errors
            return ResponseEntity.status(500)
                    .body(new MessageResponse("An error occurred during login: " + e.getMessage()));
        }
    }
}