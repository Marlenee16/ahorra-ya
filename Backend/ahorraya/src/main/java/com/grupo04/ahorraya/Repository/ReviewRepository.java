package com.grupo04.ahorraya.Repository;

import com.grupo04.ahorraya.models.entities.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {

    Review findByIdReview(UUID idReview);

    List<Review> findByStore_IdStoreAndActive(UUID idStore, Boolean active);

    Review findByUser_IdUserAndStore_IdStore(UUID idUser, UUID idStore);

    Long countByStore_IdStoreAndActive(UUID idStore, Boolean active);
}
