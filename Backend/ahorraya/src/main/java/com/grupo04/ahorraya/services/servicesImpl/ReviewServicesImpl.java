package com.grupo04.ahorraya.services.servicesImpl;

import com.grupo04.ahorraya.Repository.ReviewRepository;
import com.grupo04.ahorraya.Repository.StoreRepository;
import com.grupo04.ahorraya.Repository.UserRepository;
import com.grupo04.ahorraya.models.dtos.ReviewDTO;
import com.grupo04.ahorraya.models.dtos.ReviewResponseDTO;
import com.grupo04.ahorraya.models.dtos.ReviewUpdateDTO;
import com.grupo04.ahorraya.models.entities.Review;
import com.grupo04.ahorraya.models.entities.Store;
import com.grupo04.ahorraya.models.entities.User;
import com.grupo04.ahorraya.services.ReviewServices;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class ReviewServicesImpl implements ReviewServices {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StoreRepository storeRepository;

    // Ahorra Ya lógica backend agregada para reseñas 
    // Centraliza las reglas de negocio para calificaciones y comentarios de tiendas.
    // Relacionado con Issue #8: endpoints REST para gestionar reseñas.

    @Override
    @Transactional(rollbackOn = Exception.class)
    public void addReview(ReviewDTO info, UUID userId) throws Exception {
        User user = userRepository.findByIdUser(userId);
        if (user == null) {
            throw new Exception("User not found");
        }

        Store store = storeRepository.findByIdStore(info.getStore());
        if (store == null) {
            throw new Exception("Store not found");
        }

        Review existingReview = reviewRepository.findByUser_IdUserAndStore_IdStore(userId, info.getStore());
        if (existingReview != null && existingReview.getActive()) {
            throw new Exception("Review already exists for this store");
        }

        if (existingReview != null && !existingReview.getActive()) {
            existingReview.setRating(info.getRating());
            existingReview.setComment(info.getComment());
            existingReview.setActive(true);
            reviewRepository.save(existingReview);
            return;
        }

        Review review = new Review(user, store, info.getRating(), info.getComment());
        reviewRepository.save(review);
    }

    @Override
    public List<ReviewResponseDTO> getReviewsByStore(UUID storeId) throws Exception {
        Store store = storeRepository.findByIdStore(storeId);
        if (store == null) {
            throw new Exception("Store not found");
        }

        return reviewRepository.findByStore_IdStoreAndActive(storeId, true)
                .stream()
                .map(ReviewResponseDTO::new)
                .toList();
    }

    @Override
    @Transactional(rollbackOn = Exception.class)
    public void updateReview(UUID reviewId, ReviewUpdateDTO info, UUID userId) throws Exception {
        Review review = reviewRepository.findByIdReview(reviewId);
        if (review == null || !review.getActive()) {
            throw new Exception("Review not found");
        }

        if (!review.getUser().getIdUser().equals(userId)) {
            throw new Exception("You can only update your own review");
        }

        review.setRating(info.getRating());
        review.setComment(info.getComment());

        reviewRepository.save(review);
    }

    @Override
    @Transactional(rollbackOn = Exception.class)
    public void deleteReview(UUID reviewId, UUID userId) throws Exception {
        Review review = reviewRepository.findByIdReview(reviewId);
        if (review == null || !review.getActive()) {
            throw new Exception("Review not found");
        }

        if (!review.getUser().getIdUser().equals(userId)) {
            throw new Exception("You can only delete your own review");
        }

        review.setActive(false);
        reviewRepository.save(review);
    }
}