package com.grupo04.ahorraya.models.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDTO {
    private String email;
    private long favoritosCount;
    private long resenasCount; // TODO: implementar cuando exista la entidad Review (issue #7)
}
