package com.grupo04.ahorraya.Repository;

import com.grupo04.ahorraya.models.entities.Store;
import com.grupo04.ahorraya.models.entities.StoreRating;
import com.grupo04.ahorraya.models.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface StoreRatingRepository extends JpaRepository<StoreRating, UUID> {
    Optional<StoreRating> findByUserAndStore(User user, Store store);
    
    @Query("SELECT AVG(r.rating) FROM StoreRating r WHERE r.store = :store")
    Double getAverageRatingForStore(@Param("store") Store store);
}
