package com.company.placement.service;

import com.company.placement.dto.PredictionRequest;
import com.company.placement.dto.PredictionResponse;
import com.company.placement.exception.UnauthorizedException;
import com.company.placement.model.PredictionEntity;
import com.company.placement.model.UserEntity;
import com.company.placement.repository.PredictionRepository;
import com.company.placement.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class PredictionService {
  private static final Logger log = LoggerFactory.getLogger(PredictionService.class);

  private final MlClient mlClient;
  private final UserRepository userRepository;
  private final PredictionRepository predictionRepository;
  private final ObjectMapper objectMapper;

  public PredictionService(
      MlClient mlClient,
      UserRepository userRepository,
      PredictionRepository predictionRepository,
      ObjectMapper objectMapper
  ) {
    this.mlClient = mlClient;
    this.userRepository = userRepository;
    this.predictionRepository = predictionRepository;
    this.objectMapper = objectMapper;
  }

  public PredictionResponse predictAndStore(PredictionRequest req, Authentication auth) {
    if (auth == null || auth.getName() == null) throw new UnauthorizedException("Unauthorized");
    UserEntity user = userRepository.findByEmail(auth.getName())
        .orElseThrow(() -> new UnauthorizedException("Unauthorized"));

    PredictionResponse resp = mlClient.predict(req);

    try {
      String inputJson = objectMapper.writeValueAsString(req);
      PredictionEntity p = PredictionEntity.builder()
          .user(user)
          .inputJson(inputJson)
          .predictedLabel(resp.getLabel())
          .predictedProbability(resp.getProbability())
          .build();
      predictionRepository.save(p);
    } catch (Exception e) {
      // If persistence fails we still return the prediction; storing history is a secondary concern.
      log.warn("Failed to persist prediction history: {}", e.getMessage());
    }

    return resp;
  }
}

