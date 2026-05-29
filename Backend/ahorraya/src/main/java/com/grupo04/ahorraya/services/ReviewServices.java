package com.grupo04.ahorraya.services;

import com.grupo04.ahorraya.models.dtos.ReviewDTO;
import com.grupo04.ahorraya.models.dtos.ReviewResponseDTO;
import com.grupo04.ahorraya.models.dtos.ReviewUpdateDTO;

import java.util.List;
import java.util.UUID;

public interface ReviewServices {

    void addReview(ReviewDTO info, UUID userId) throws Exception;

    List<ReviewResponseDTO> getReviewsByStore(UUID storeId) throws Exception;

    void updateReview(UUID reviewId, ReviewUpdateDTO info, UUID userId) throws Exception;

    void deleteReview(UUID reviewId, UUID userId) throws Exception;
}