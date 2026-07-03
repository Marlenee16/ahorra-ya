package com.grupo04.ahorraya.models.dtos;

import com.grupo04.ahorraya.models.entities.Review;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
public class ReviewResponseDTO {

    private UUID idReview;
    private UUID idUser;
    private String username;
    private UUID idStore;
    private String storeName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
    private Boolean active;

    public ReviewResponseDTO(Review review) {
        this.idReview = review.getIdReview();
        this.idUser = review.getUser().getIdUser();
        this.username = review.getUser().getUsername();
        this.idStore = review.getStore().getIdStore();
        this.storeName = review.getStore().getName();
        this.rating = review.getRating();
        this.comment = review.getComment();
        this.createdAt = review.getCreatedAt();
        this.active = review.getActive();
    }
}