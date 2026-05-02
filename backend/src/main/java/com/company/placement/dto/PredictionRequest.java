package com.company.placement.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PredictionRequest {
  @NotNull
  @Min(0)
  @Max(10)
  private Integer cgpa;

  @NotNull
  @Min(0)
  @Max(100)
  private Integer aptitudeScore;

  @NotNull
  @Min(0)
  @Max(100)
  private Integer communicationScore;

  @NotNull
  @Min(0)
  @Max(50)
  private Integer internships;

  @NotNull
  @Min(0)
  @Max(50)
  private Integer projects;

  @NotNull
  private Boolean hasBacklogs;
}

