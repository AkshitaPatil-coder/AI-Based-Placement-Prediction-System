package com.company.placement.controller;

import com.company.placement.dto.PredictionRequest;
import com.company.placement.dto.PredictionResponse;
import com.company.placement.service.PredictionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
public class PredictionController {
  private final PredictionService predictionService;

  public PredictionController(PredictionService predictionService) {
    this.predictionService = predictionService;
  }

  @PostMapping("/predict")
  @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
  public ResponseEntity<PredictionResponse> predict(@Valid @RequestBody PredictionRequest req, Authentication auth) {
    return ResponseEntity.ok(predictionService.predictAndStore(req, auth));
  }
}

