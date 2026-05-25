package com.grupo04.ahorraya.models.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@Entity
@Table(name = "CalificacionTienda", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"id_tienda", "id_user"})
})
public class StoreRating {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id_calificacion", updatable = false, nullable = false)
    private UUID idRating;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_user", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_tienda", nullable = false)
    private Store store;

    @Column(name = "calificacion", nullable = false)
    private Integer rating;

    public StoreRating(User user, Store store, Integer rating) {
        super();
        this.user = user;
        this.store = store;
        this.rating = rating;
    }
}
