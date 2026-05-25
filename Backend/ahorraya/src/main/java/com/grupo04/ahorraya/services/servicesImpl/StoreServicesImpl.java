package com.grupo04.ahorraya.services.servicesImpl;

import com.grupo04.ahorraya.Repository.DepartamentRepository;
import com.grupo04.ahorraya.Repository.MunicipalityRepository;
import com.grupo04.ahorraya.Repository.OfferRepository;
import com.grupo04.ahorraya.Repository.StoreRepository;
import com.grupo04.ahorraya.Repository.StoreRatingRepository;
import com.grupo04.ahorraya.models.dtos.StoreDTO;
import com.grupo04.ahorraya.models.dtos.StoreUpdateDTO;
import com.grupo04.ahorraya.models.entities.Departament;
import com.grupo04.ahorraya.models.entities.Municipality;
import com.grupo04.ahorraya.models.entities.Offer;
import com.grupo04.ahorraya.models.entities.Store;
import com.grupo04.ahorraya.models.entities.StoreRating;
import com.grupo04.ahorraya.models.entities.User;
import com.grupo04.ahorraya.services.StoreServices;
import com.grupo04.ahorraya.services.UserServices;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class StoreServicesImpl implements StoreServices {
    @Autowired
    private StoreRepository storeRepository;

    @Autowired
    private StoreRatingRepository storeRatingRepository;

    @Autowired
    private UserServices userService;

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private MunicipalityRepository municipalityRepository;

    @Autowired
    private DepartamentRepository departamentRepository;

    @Override
    @Transactional(rollbackOn = Exception.class)
    public UUID saveStore(StoreDTO info) throws Exception {
        Departament departament = departamentRepository.findByName(info.getDepartament());
        if (departament == null) {
            throw new Exception("Departament not found");
        }

        Municipality municipality = municipalityRepository.findByName(info.getMunicipality());
        if (municipality == null) {
            throw new Exception("Municipality not found");
        }

        Store store = new Store(info.getName(), info.getDescription(), info.getLatitude(),
                info.getLongitude(), departament, municipality, info.getDirection(), info.getOwnerName(),
                info.getWebSite(), info.getPhone(), info.getEmail());
        storeRepository.save(store);
        return store.getIdStore();
    }

    @Override
    @Transactional(rollbackOn = Exception.class)
    public void deleteStore(UUID idStore) throws Exception{
        try {
            storeRepository.deleteById(idStore);
        } catch (Exception e) {
            throw new Exception("Error delete store");
        }
    }

    @Override
    @Transactional(rollbackOn = Exception.class)
    public void updateStore(StoreUpdateDTO info)throws Exception {
        Store store = storeRepository.findByIdStore(info.getIdStore());
        if (store == null) {
            throw new Exception("Store not found");
        }
        Departament departament = departamentRepository.findByName(info.getDepartament());

        if (departament == null) {
            throw new Exception("Departament not found");
        }

        Municipality municipality = municipalityRepository.findByName(info.getMunicipality());

        if (municipality == null) {
            throw new Exception("Municipality not found");
        }
            store.setIdStore(store.getIdStore());
            store.setName(info.getName());
            store.setDescription(info.getDescription());
            store.setLatitude(info.getLatitude());
            store.setLonguitude(info.getLongitude());
            store.setDepartament(departament);
            store.setMunicipality(municipality);
            store.setDirection(info.getDirection());
            store.setOwnerName(info.getOwnerName());
            store.setWebSite(info.getWebSite());
            store.setPhone(info.getPhone());
            store.setEmail(info.getEmail());

            storeRepository.save(store);
    }

    @Override
    public Store getStoreById(UUID idStore) {
        Store store = storeRepository.findByIdStore(idStore);
        populateRatings(store);
        return store;
    }

    @Override
    public List<Store> getStoreByName(String name) {
        List<Store> stores = storeRepository.findAll().stream()
        		.filter(store -> store.getName().toLowerCase().contains(name.toLowerCase())).toList();
        populateRatings(stores);
        return stores;
    }
    
    @Override
    public List<Store> getStoreByDepartment(String department) {
        List<Store> stores = storeRepository.findAll().stream()
        		.filter(store -> store.getDepartament().getName().toLowerCase().contains(department.toLowerCase())).toList();
        populateRatings(stores);
        return stores;
    }
    
    @Override
    public List<Store> getStoreByMunicipality(String municipality) {
        List<Store> stores = storeRepository.findAll().stream()
        		.filter(store -> store.getMunicipality().getName().toLowerCase().contains(municipality.toLowerCase())).toList();
        populateRatings(stores);
        return stores;
    }

    @Override
    public List<Store> getAllStores() {
        List<Store> stores = storeRepository.findAll();
        populateRatings(stores);
        return stores;
    }

    @Override
    public List<Offer> getOffersByStore(UUID idStore) {
        return offerRepository.findAll().stream()
                .filter(offer -> offer.getStore().getIdStore().equals(idStore)).toList();
    }

    @Override
    public List<Offer> getOffersActiveAndByStore(UUID idStore, Boolean active) {
        return offerRepository.findAll().stream()
                .filter(offer -> offer.getStore().getIdStore().equals(idStore) && offer.getActive().equals(active)).toList();
    }

    @Override
    @Transactional(rollbackOn = Exception.class)
    public void rateStore(UUID idStore, User user, Integer rating) throws Exception {
        Store store = storeRepository.findByIdStore(idStore);
        if (store == null) {
            throw new Exception("Store not found");
        }
        
        StoreRating storeRating = storeRatingRepository.findByUserAndStore(user, store)
            .orElse(new StoreRating(user, store, rating));
        
        storeRating.setRating(rating);
        storeRatingRepository.save(storeRating);
    }

    private void populateRatings(Store store) {
        if (store == null) return;
        Double avg = storeRatingRepository.getAverageRatingForStore(store);
        store.setAverageRating(avg != null ? avg : 0.0);
        
        try {
            User user = userService.findUserAuthenticated();
            if (user != null) {
                storeRatingRepository.findByUserAndStore(user, store)
                    .ifPresent(r -> store.setUserRating(r.getRating()));
            }
        } catch (Exception e) {
            // Ignore if no user is authenticated or error occurs
        }
    }

    private void populateRatings(List<Store> stores) {
        if (stores == null) return;
        stores.forEach(this::populateRatings);
    }

}
