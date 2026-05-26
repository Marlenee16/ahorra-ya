package com.grupo04.ahorraya.Repository;

import com.grupo04.ahorraya.models.dtos.StoreHeatmapDTO;
import com.grupo04.ahorraya.models.entities.Departament;
import com.grupo04.ahorraya.models.entities.Municipality;
import com.grupo04.ahorraya.models.entities.Store;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface StoreRepository extends JpaRepository<Store, UUID> {
    Store findByName(String name);
    Store findByIdStore(UUID id);
    List<Store> findAllByDepartament(Departament departament);

    @Query("SELECT new com.grupo04.ahorraya.models.dtos.StoreHeatmapDTO(s.latitude, s.longuitude, COUNT(o)) " +
           "FROM Store s JOIN s.offers o " +
           "WHERE o.active = true " +
           "GROUP BY s.idStore, s.latitude, s.longuitude")
    List<StoreHeatmapDTO> findHeatmapData();
}
