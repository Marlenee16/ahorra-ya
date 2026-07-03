package com.grupo04.ahorraya.models.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StoreMapDTO {
    private UUID id;
    private String name;
    private Double latitude;
    private Double longitude;
    private String imageUrl;
}
