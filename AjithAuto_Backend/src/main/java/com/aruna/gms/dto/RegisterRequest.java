package com.aruna.gms.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class RegisterRequest {
    private String username;
    private String password;
    private String email;
    private String fullName;
    private String telephone;
    private String role; // ADMIN, MECHANIC, etc.
}