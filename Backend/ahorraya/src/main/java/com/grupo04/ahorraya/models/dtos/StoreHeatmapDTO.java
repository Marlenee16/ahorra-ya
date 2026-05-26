package com.grupo04.ahorraya.models.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StoreHeatmapDTO {
    private Double latitude;
    private Double longitude;
    private Long offerCount;
}
