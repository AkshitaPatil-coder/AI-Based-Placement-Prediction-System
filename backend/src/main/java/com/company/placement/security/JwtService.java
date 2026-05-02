package com.company.placement.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Map;

@Service
public class JwtService {
  private final SecretKey key;
  private final long expirationMinutes;

  public JwtService(
      @Value("${jwt.secret}") String jwtSecret,
      @Value("${jwt.expiration-minutes}") long expirationMinutes
  ) {
    // For interviews and local dev we accept plain text; for production provide Base64 and rotate via secret manager.
    byte[] raw = jwtSecret.matches("^[A-Za-z0-9+/=]+$") ? Decoders.BASE64.decode(jwtSecret) : jwtSecret.getBytes();
    this.key = Keys.hmacShaKeyFor(raw.length < 32 ? padTo32(raw) : raw);
    this.expirationMinutes = expirationMinutes;
  }

  public String generateToken(String subjectEmail, String role) {
    Instant now = Instant.now();
    Instant exp = now.plus(expirationMinutes, ChronoUnit.MINUTES);
    return Jwts.builder()
        .subject(subjectEmail)
        .issuedAt(Date.from(now))
        .expiration(Date.from(exp))
        .claims(Map.of("role", role))
        .signWith(key)
        .compact();
  }

  public String extractSubject(String token) {
    return parse(token).getSubject();
  }

  public String extractRole(String token) {
    Object role = parse(token).get("role");
    return role == null ? null : role.toString();
  }

  public boolean isTokenValid(String token, String expectedSubject) {
    Claims c = parse(token);
    return expectedSubject.equals(c.getSubject()) && c.getExpiration().after(new Date());
  }

  private Claims parse(String token) {
    return Jwts.parser()
        .verifyWith(key)
        .build()
        .parseSignedClaims(token)
        .getPayload();
  }

  private static byte[] padTo32(byte[] in) {
    byte[] out = new byte[32];
    for (int i = 0; i < out.length; i++) out[i] = in[i % in.length];
    return out;
  }
}

