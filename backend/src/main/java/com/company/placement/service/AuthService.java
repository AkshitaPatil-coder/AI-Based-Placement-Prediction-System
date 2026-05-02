package com.company.placement.service;

import com.company.placement.dto.AuthResponse;
import com.company.placement.dto.LoginRequest;
import com.company.placement.dto.RegisterRequest;
import com.company.placement.exception.BadRequestException;
import com.company.placement.model.Role;
import com.company.placement.model.UserEntity;
import com.company.placement.repository.UserRepository;
import com.company.placement.security.JwtService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
  private static final Logger log = LoggerFactory.getLogger(AuthService.class);

  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final AuthenticationManager authenticationManager;
  private final JwtService jwtService;

  public AuthService(
      UserRepository userRepository,
      PasswordEncoder passwordEncoder,
      AuthenticationManager authenticationManager,
      JwtService jwtService
  ) {
    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.authenticationManager = authenticationManager;
    this.jwtService = jwtService;
  }

  public AuthResponse register(RegisterRequest req) {
    if (userRepository.existsByEmail(req.getEmail().toLowerCase().trim())) {
      throw new BadRequestException("Email already registered");
    }

    UserEntity user = UserEntity.builder()
        .fullName(req.getFullName().trim())
        .email(req.getEmail().toLowerCase().trim())
        .passwordHash(passwordEncoder.encode(req.getPassword()))
        .role(Role.USER)
        .build();
    user = userRepository.save(user);

    String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
    log.info("Registered user id={} email={}", user.getId(), user.getEmail());
    return AuthResponse.builder()
        .token(token)
        .tokenType("Bearer")
        .userId(user.getId())
        .email(user.getEmail())
        .role(user.getRole().name())
        .build();
  }

  public AuthResponse login(LoginRequest req) {
    String email = req.getEmail().toLowerCase().trim();
    Authentication auth = authenticationManager.authenticate(
        new UsernamePasswordAuthenticationToken(email, req.getPassword())
    );

    // Role is loaded by UserDetailsService, but token role should reflect DB role for consistency.
    UserEntity user = userRepository.findByEmail(email)
        .orElseThrow(() -> new BadRequestException("Invalid credentials"));

    String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
    log.info("Login success email={}", email);
    return AuthResponse.builder()
        .token(token)
        .tokenType("Bearer")
        .userId(user.getId())
        .email(user.getEmail())
        .role(user.getRole().name())
        .build();
  }
}

