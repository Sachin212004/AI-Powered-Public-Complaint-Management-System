package com.aipubliccomplaint.complaintservice.service;

import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

@Service
public class AIService {

    private final RestClient restClient;

    public AIService() {
        this.restClient = RestClient.builder()
                .baseUrl("http://127.0.0.1:5000")
                .build();
    }

    public Map<String, Object> analyzeComplaint(
            String complaint,
            boolean isDuplicate,
            boolean locationAvailable) {

        Map<String, Object> request = Map.of(
                "complaint", complaint,
                "is_duplicate", isDuplicate,
                "location_available", locationAvailable
        );

        return restClient.post()
                .uri("/predict")
                .body(request)
                .retrieve()
                .body(Map.class);
    }
    public Map<String, Object> checkDuplicate(
        String complaint,
        java.util.List<String> existingComplaints) {

    Map<String, Object> request = Map.of(
            "complaint", complaint,
            "existing_complaints", existingComplaints
    );

    return restClient.post()
            .uri("/check-duplicate")
            .body(request)
            .retrieve()
            .body(Map.class);
    }
    public Map<String, Object> analyzeImage(MultipartFile image) {

    MultipartBodyBuilder builder = new MultipartBodyBuilder();

    builder.part("image", image.getResource());

    return restClient.post()
            .uri("/analyze-image")
            .contentType(MediaType.MULTIPART_FORM_DATA)
            .body(builder.build())
            .retrieve()
            .body(Map.class);
    }
}