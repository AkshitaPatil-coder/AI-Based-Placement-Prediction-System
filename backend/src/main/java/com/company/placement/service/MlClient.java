package com.company.placement.service;

import com.company.placement.dto.PredictionRequest;
import com.company.placement.dto.PredictionResponse;
import com.company.placement.exception.BadRequestException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class MlClient {
  private static final Logger log = LoggerFactory.getLogger(MlClient.class);

  private final RestTemplate restTemplate;
  private final String baseUrl;

  public MlClient(RestTemplate restTemplate, @Value("${ml.service.base-url}") String baseUrl) {
    this.restTemplate = restTemplate;
    this.baseUrl = baseUrl;
  }

  public PredictionResponse predict(PredictionRequest req) {
    String url = baseUrl + "/predict";
    Map<String, Object> payload = Map.of(
        "cgpa", req.getCgpa(),
        "aptitudeScore", req.getAptitudeScore(),
        "communicationScore", req.getCommunicationScore(),
        "internships", req.getInternships(),
        "projects", req.getProjects(),
        "hasBacklogs", req.getHasBacklogs()
    );

    HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);

    try {
      ResponseEntity<Map> resp = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);
      if (!resp.getStatusCode().is2xxSuccessful() || resp.getBody() == null) {
        throw new BadRequestException("ML service returned invalid response");
      }
      Object label = resp.getBody().get("label");
      Object prob = resp.getBody().get("probability");
      return PredictionResponse.builder()
          .label(label == null ? "UNKNOWN" : label.toString())
          .probability(prob == null ? null : Double.valueOf(prob.toString()))
          .build();
    } catch (RestClientException e) {
      log.warn("ML service call failed: {}", e.getMessage());
      throw new BadRequestException("ML service unavailable");
    }
  }
}

