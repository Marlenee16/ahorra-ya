package com.grupo04.ahorraya.controllers;

import com.grupo04.ahorraya.models.dtos.MessageDTO;
import com.grupo04.ahorraya.models.dtos.ReviewDTO;
import com.grupo04.ahorraya.models.dtos.ReviewUpdateDTO;
import com.grupo04.ahorraya.models.entities.User;
import com.grupo04.ahorraya.services.ReviewServices;
import com.grupo04.ahorraya.services.UserServices;
import com.grupo04.ahorraya.utils.RequestErrorHandler;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/review")
public class ReviewController {

    @Autowired
    private ReviewServices reviewServices;

    @Autowired
    private UserServices userService;

    @Autowired
    private RequestErrorHandler errorHandler;

    // === Ahorra Ya v1.2 - Inicio endpoints agregados para reseñas de tiendas ===
    // Permite crear, consultar, actualizar y desactivar reseñas asociadas a una tienda.
    // Relacionado con Issue #8: endpoints REST para gestionar reseñas.
    // === Ahorra Ya v1.2 - Fin endpoints agregados para reseñas de tiendas ===

    @PostMapping("/")
    public ResponseEntity<?> addReview(@RequestBody @Valid ReviewDTO info, BindingResult validations) {
        User userFound = userService.findUserAuthenticated();
        if (userFound == null)
            return new ResponseEntity<>(new MessageDTO("User not authenticated"), HttpStatus.NOT_FOUND);

        if (validations.hasErrors()) {
            return new ResponseEntity<>(errorHandler.mapErrors(validations.getFieldErrors()), HttpStatus.BAD_REQUEST);
        }

        try {
            reviewServices.addReview(info, userFound.getIdUser());
            return new ResponseEntity<>(new MessageDTO("Review added successfully!"), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(new MessageDTO(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/store/{storeId}")
    public ResponseEntity<?> getReviewsByStore(@PathVariable("storeId") UUID storeId) {
        User userFound = userService.findUserAuthenticated();
        if (userFound == null)
            return new ResponseEntity<>(new MessageDTO("User not authenticated"), HttpStatus.NOT_FOUND);

        try {
            return new ResponseEntity<>(reviewServices.getReviewsByStore(storeId), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(new MessageDTO(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @PutMapping("/{reviewId}")
    public ResponseEntity<?> updateReview(
            @PathVariable("reviewId") UUID reviewId,
            @RequestBody @Valid ReviewUpdateDTO info,
            BindingResult validations) {

        User userFound = userService.findUserAuthenticated();
        if (userFound == null)
            return new ResponseEntity<>(new MessageDTO("User not authenticated"), HttpStatus.NOT_FOUND);

        if (validations.hasErrors()) {
            return new ResponseEntity<>(errorHandler.mapErrors(validations.getFieldErrors()), HttpStatus.BAD_REQUEST);
        }

        try {
            reviewServices.updateReview(reviewId, info, userFound.getIdUser());
            return new ResponseEntity<>(new MessageDTO("Review updated successfully!"), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(new MessageDTO(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }

    @DeleteMapping("/{reviewId}")
    public ResponseEntity<?> deleteReview(@PathVariable("reviewId") UUID reviewId) {
        User userFound = userService.findUserAuthenticated();
        if (userFound == null)
            return new ResponseEntity<>(new MessageDTO("User not authenticated"), HttpStatus.NOT_FOUND);

        try {
            reviewServices.deleteReview(reviewId, userFound.getIdUser());
            return new ResponseEntity<>(new MessageDTO("Review deleted successfully!"), HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(new MessageDTO(e.getMessage()), HttpStatus.BAD_REQUEST);
        }
    }
}
