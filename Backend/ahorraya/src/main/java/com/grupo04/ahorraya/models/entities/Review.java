package com.grupo04.ahorraya.models.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@Entity
@Table(
        name = "Resena",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"id_user", "id_tienda"})
        }
)
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id_resena", updatable = false, nullable = false)
    private UUID idReview;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_user", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_tienda", nullable = false)
    private Store store;

    @Column(name = "calificacion", nullable = false)
    private Integer rating;

    @Column(name = "comentario", length = 500)
    private String comment;

    @Column(name = "fecha_creacion")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "activo")
    private Boolean active = true;

    public Review(User user, Store store, Integer rating, String comment) {
        this.user = user;
        this.store = store;
        this.rating = rating;
        this.comment = comment;
        this.createdAt = LocalDateTime.now();
        this.active = true;
    }
}