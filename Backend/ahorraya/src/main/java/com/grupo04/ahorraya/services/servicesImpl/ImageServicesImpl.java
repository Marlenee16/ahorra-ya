package com.grupo04.ahorraya.services.servicesImpl;

import com.grupo04.ahorraya.Repository.ImageRepository;
import com.grupo04.ahorraya.Repository.OfferRepository;
import com.grupo04.ahorraya.Repository.StoreRepository;
import com.grupo04.ahorraya.models.dtos.ImageUpdateDTO;
import com.grupo04.ahorraya.models.entities.Image;
import com.grupo04.ahorraya.models.entities.Offer;
import com.grupo04.ahorraya.models.entities.Store;
import com.grupo04.ahorraya.services.ImageServices;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class ImageServicesImpl implements ImageServices {

    @Autowired
    ImageRepository imageRepository;

    @Autowired
    StoreRepository storeRepository;

    @Autowired
    OfferRepository offerRepository;


    @Value("${app.upload.directory:uploadDirectory}")
    private String uploadDirectory;

    @PostConstruct
    public void init() {
        try {
            // Obtener el directorio donde se ejecuta el JAR
            String currentDir = System.getProperty("user.dir");
            Path uploadPath = Paths.get(currentDir, uploadDirectory);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
                System.out.println("Upload directory created: " + uploadPath.toAbsolutePath());
            } else {
                System.out.println("Upload directory already exists: " + uploadPath.toAbsolutePath());
            }
        } catch (IOException e) {
            System.err.println("Error creating upload directory: " + e.getMessage());
        }
    }

    @Override
    public void save(MultipartFile file, UUID storeId, UUID offerId) throws Exception {
        // Crear ruta completa usando el directorio donde se ejecuta el JAR
        String currentDir = System.getProperty("user.dir");
        Path uploadPath = Paths.get(currentDir, uploadDirectory);

        // Asegurar que el directorio existe
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Generar nombre único para el archivo
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path filePath = uploadPath.resolve(fileName);

        try {
            // Guardar archivo
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Crear entidad Image
            Image image = new Image();
            image.setName(fileName);
            image.setUrl(filePath.toString());

            // Asociar con store o offer usando métodos JPA estándar
            if (storeId != null) {
                Store store = storeRepository.findById(storeId).orElse(null);
                if (store != null) {
                    image.setStore(store);
                }
            }

            if (offerId != null) {
                Offer offer = offerRepository.findById(offerId).orElse(null);
                if (offer != null) {
                    image.setOffer(offer);
                }
            }

            // Guardar en base de datos
            imageRepository.save(image);
            System.out.println("Image saved successfully: " + fileName + " at " + filePath.toAbsolutePath());

        } catch (IOException e) {
            System.err.println("Error saving file: " + e.getMessage());
            throw new Exception("Error saving image file", e);
        }
    }



    @Override
    public void delete(UUID id) {
        Image image = imageRepository.findImageByidImage(id);
        imageRepository.delete(image);
    }

    @Override
    public void deleteByOffer(Offer offer) {
        List<Image> images = imageRepository.findAllByOffer(offer);

        for (Image image : images) {
            File file = new File(image.getUrl());
            if (file.exists()) {
                if (file.delete()) {
                    System.out.println("Deleted file: " + image.getUrl());
                } else {
                    System.out.println("Failed to delete file: " + image.getUrl());
                }
            }
        }

        imageRepository.deleteAll(images);
    }

    @Override
    public void updateImage(ImageUpdateDTO info) {
        Image imageFound = imageRepository.findImageByidImage(info.getIdImage());

        if (imageFound == null) {
            throw new RuntimeException("Image not found");
        }

        if (info.getStore() != null) {
            Store store = storeRepository.findByIdStore(info.getStore());
            if (store == null) {
                throw new RuntimeException("Store not found");
            }
            imageFound.setStore(store);
        }

        if (info.getOffer() != null) {
            Offer offer = offerRepository.getByIdOffer(info.getOffer());
            if (offer == null) {
                throw new RuntimeException("Offer not found");
            }
            imageFound.setOffer(offer);
        }

        imageFound.setIdImage(info.getIdImage());

        if (info.getName() != null) {
            imageFound.setName(info.getName());
        }

        if (info.getUrl() != null) {
            File file = new File(imageFound.getUrl());
            if (file.exists()) {
                // Cambiando el nombre del archivo por el nuevo
                String newName = info.getName();
                Path source = file.toPath();
                Path target = source.resolveSibling(newName); // Resolviendo el nuevo nombre en el mismo directorio

                // Verificar si el directorio padre es válido
                File parentDir = target.getParent().toFile();
                if (parentDir != null && !parentDir.exists()) {
                    parentDir.mkdirs();
                }

                try {
                    Files.move(source, target, StandardCopyOption.REPLACE_EXISTING);
                } catch (Exception e) {
                    throw new RuntimeException("Error updating image", e);
                }
                imageFound.setUrl(target.toString());
            }
        }

        if (info.getFile() != null) {
            try {
                Path imagePath = Paths.get(uploadDirectory).resolve(imageFound.getName()).normalize();
                Files.copy(info.getFile().getInputStream(), imagePath, StandardCopyOption.REPLACE_EXISTING);
                imageFound.setUrl(imagePath.toString());

            } catch (Exception e) {
                throw new RuntimeException("Error updating image", e);
            }
        }

        imageRepository.save(imageFound);
    }



    @Override
    public Image findById(UUID id) {
        return imageRepository.findImageByidImage(id);
    }

    @Override
    public Image findByName(String name) {
        return imageRepository.findImageByName(name);
    }

    @Override
    public Resource getImage(String name) {
        try {
            Path imagePath = Paths.get(uploadDirectory).resolve(name).normalize();
            Resource resource = new UrlResource(imagePath.toUri());

            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new RuntimeException("Image not found: " + imagePath);
            }
        } catch (MalformedURLException e) {
            throw new RuntimeException("Error loading the image", e);
        }

    }

    @Override
    public Resource getImageByStore(Store store) {
        List<Image> imageName =  imageRepository.findAllByStore(store);
        if(!imageName.isEmpty())
            return getImage(imageName.get(0).getName());
        return null;
    }

    @Override
    public Resource getImageByOffer(Offer offer) {
        List<Image> imageName =  imageRepository.findAllByOffer(offer);
        if(!imageName.isEmpty())
            return getImage(imageName.get(0).getName());
        return null;
    }

    @Override
    public List<Image> getImageInfoByStore(Store store) {
        List<Image> imageName =  imageRepository.findAllByStore(store);
        if(!imageName.isEmpty())
            return imageName;
        return null;
    }

    @Override
    public List<Image> getImageInfoByOffer(Offer offer) {
        List<Image> imageName =  imageRepository.findAllByOffer(offer);
        if(!imageName.isEmpty())
            return imageName;
        return null;
    }
}
