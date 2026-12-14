package com.aipubliccomplaint.complaintservice.service;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.aipubliccomplaint.complaintservice.entity.Complaint;
import com.aipubliccomplaint.complaintservice.repository.ComplaintRepository;

@Service
public class ComplaintService {

    private static final Logger logger =
        LoggerFactory.getLogger(ComplaintService.class);
        
    private final ComplaintRepository complaintRepository;
    private final AIService aiService;
    private final EmailNotificationService emailNotificationService;

    public ComplaintService(
        ComplaintRepository complaintRepository,
        AIService aiService,
        EmailNotificationService emailNotificationService) {
                
                this.complaintRepository = complaintRepository;
                this.aiService = aiService;
                this.emailNotificationService = emailNotificationService;
        }

    // =========================================================
    // TEXT + IMAGE AI CONSISTENCY CHECK
    // =========================================================
    
    private String normalizeImageProblemType(String imageProblemType) {
        if (imageProblemType == null) {
                return "UNKNOWN";
        }
        
        return switch (imageProblemType.toUpperCase()) {
                case "POTHOLE",
                "ROAD_DAMAGE",
                "ROAD_CRACK" ->
                "ROAD";
                
                case "TRAFFIC_OR_PARKING" ->
                "TRAFFIC";
                
                default ->
                imageProblemType.toUpperCase();
        };
    }
    // =========================================================
    // DETERMINE TEXT + IMAGE RELATIONSHIP
    // =========================================================
    
    private String determineConsistency(String textCategory, String imageProblemType) {
        
        if (textCategory == null ||imageProblemType == null) {
                return "MISMATCH";
        }
        String text =
            textCategory.toUpperCase();
        
        String image =
            normalizeImageProblemType(
                    imageProblemType
            );
        
        // -----------------------------------------------------
        // Exact category match
        // -----------------------------------------------------
        
        if (text.equals(image)) {
                return "MATCH";
        }
        
        // -----------------------------------------------------
        // Related civic infrastructure categories
        // -----------------------------------------------------
        
        if (
                (text.equals("WATER") &&
                image.equals("DRAINAGE"))

        ||

        (text.equals("DRAINAGE") &&
         image.equals("WATER"))

        ||

        (text.equals("SANITATION") &&
         image.equals("DRAINAGE"))

        ||

        (text.equals("DRAINAGE") &&
         image.equals("SANITATION"))
    ) {

        return "RELATED";
    }


    // -----------------------------------------------------
    // Different categories
    // -----------------------------------------------------

    return "MISMATCH";
}

// =========================================================
// AUTOMATIC DEPARTMENT ASSIGNMENT
// =========================================================
    
private String determineDepartment(String category) {

    if (category == null) {
        return "General Civic Services";
    }

    String normalizedCategory = category
            .trim()
            .toUpperCase()
            .replace("-", "_")
            .replace(" ", "_");

    return switch (normalizedCategory) {

        // ROAD
        case "ROAD",
             "ROADS",
             "ROAD_PROBLEM",
             "ROAD_PROBLEMS",
             "POTHOLE",
             "POTHOLES",
             "ROAD_DAMAGE",
             "ROAD_CRACK" ->
                "Roads & Infrastructure Department";

        // WATER
        case "WATER",
             "WATER_PROBLEM",
             "WATER_PROBLEMS",
             "WATER_SUPPLY" ->
                "Water Supply Department";

        // SANITATION
        case "SANITATION",
             "SANITATION_PROBLEM",
             "SANITATION_PROBLEMS",
             "GARBAGE",
             "WASTE",
             "SOLID_WASTE" ->
                "Sanitation & Solid Waste Department";

        // STREET LIGHT
        case "STREET_LIGHT",
             "STREET_LIGHTS",
             "STREETLIGHT",
             "STREETLIGHTS",
             "STREET_LIGHT_PROBLEM",
             "STREET_LIGHT_PROBLEMS" ->
                "Street Lighting Department";

        // DRAINAGE
        case "DRAINAGE",
             "DRAINAGE_PROBLEM",
             "DRAINAGE_PROBLEMS",
             "SEWAGE",
             "SEWERAGE" ->
                "Drainage & Sewage Department";

        // ELECTRICITY
        case "ELECTRICITY",
             "ELECTRICAL",
             "ELECTRICITY_PROBLEM",
             "ELECTRICITY_PROBLEMS",
             "POWER" ->
                "Electrical Department";

        // TRAFFIC
        case "TRAFFIC",
             "TRAFFIC_PROBLEM",
             "TRAFFIC_PROBLEMS",
             "PARKING",
             "ILLEGAL_PARKING" ->
                "Traffic & Transport Department";

        // UNKNOWN / OTHER
        default ->
                "General Civic Services";
    };
}
    
    // =========================================================
    // CREATE COMPLAINT - EXISTING TEXT AI PIPELINE
    // =========================================================

    public Complaint createComplaint(Complaint complaint) {
        Complaint savedComplaint = processAndSaveComplaint(complaint);
        
        sendRegistrationEmailSafely(savedComplaint);
        
        return savedComplaint;
    }

    private Complaint processAndSaveComplaint(Complaint complaint) {

        // Get existing complaints from database
        List<Complaint> existingComplaints =
                complaintRepository.findAll();

        // Extract complaint descriptions
        List<String> existingDescriptions =
                existingComplaints.stream()
                        .map(Complaint::getDescription)
                        .filter(description -> description != null)
                        .collect(Collectors.toList());

        // Check whether the new complaint is a duplicate
        Map<String, Object> duplicateResult =
                aiService.checkDuplicate(
                        complaint.getDescription(),
                        existingDescriptions
                );

        boolean isDuplicate =
                Boolean.TRUE.equals(
                        duplicateResult.get("is_duplicate")
                );

        complaint.setIsDuplicate(isDuplicate);

        // Find the original complaint ID if duplicate
        if (isDuplicate) {

            String similarComplaint =
                    (String) duplicateResult.get(
                            "most_similar_complaint"
                    );

            existingComplaints.stream()
                    .filter(existing ->
                            similarComplaint != null
                            && similarComplaint.equals(
                                    existing.getDescription()
                            )
                    )
                    .findFirst()
                    .ifPresent(existing ->
                            complaint.setDuplicateOfId(
                                    existing.getId()
                            )
                    );
        }

        // Send complaint to AI pipeline
        Map<String, Object> aiResult =
                aiService.analyzeComplaint(
                        complaint.getDescription(),
                        isDuplicate,
                        complaint.getLatitude() != null
                        && complaint.getLongitude() != null
                );

        String category = (String) aiResult.get("category");
        String severity = (String) aiResult.get("severity");
        
        Number priorityScore = (Number) aiResult.get("priority_score");
        
        // Store AI results
        complaint.setCategory(category);
        complaint.setSeverity(severity);
        
        // Automatically assign government department
        String department = determineDepartment(category);
        complaint.setDepartment(department);

        if (priorityScore != null) {

            complaint.setPriorityScore(
                    priorityScore.doubleValue()
            );
        }

        // Save complaint
        return complaintRepository.save(complaint);
    }


    // =========================================================
    // CREATE COMPLAINT WITH IMAGE
    // =========================================================

    public Complaint createComplaint(
            Complaint complaint,
            MultipartFile image) {

        // First process the complaint using
        // the existing text AI pipeline
        Complaint savedComplaint =
                processAndSaveComplaint(complaint);

        // Analyze image if an image was uploaded
        if (image != null && !image.isEmpty()) {
                
                try {
                        // Save original uploaded image
                        savedComplaint.setImageData(image.getBytes());
                        
                        // Save image content type
                        savedComplaint.setImageContentType(
                                image.getContentType()
                        );
                        
                } catch (IOException e) {
                        throw new RuntimeException(
                                "Failed to save complaint image",
                                e
                        );
                }
                Map<String, Object> imageResult =
                        aiService.analyzeImage(image);

            // Get image analysis results
            String imageProblemType =
                    (String) imageResult.get(
                            "problem_type"
                    );

            String imageModelLabel =
                    (String) imageResult.get(
                            "model_label"
                    );

            Number imageScore =
                    (Number) imageResult.get(
                            "score"
                    );

            Number imageScoreMargin =
                    (Number) imageResult.get(
                            "score_margin"
                    );

            // Store image problem type
            savedComplaint.setImageProblemType(
                    imageProblemType
            );

            // Store model label
            savedComplaint.setImageModelLabel(
                    imageModelLabel
            );

            // Store image score
            if (imageScore != null) {

                savedComplaint.setImageScore(
                        imageScore.doubleValue()
                );
            }

            // Store score margin
            if (imageScoreMargin != null) {
                
                savedComplaint.setImageScoreMargin(
                        imageScoreMargin.doubleValue()
                );
        }
        // =====================================================
        // TEXT + IMAGE CONSISTENCY ANALYSIS
        // =====================================================
        
        String consistencyStatus =
        determineConsistency(
                savedComplaint.getCategory(),
                imageProblemType
        );
        
        savedComplaint.setAiConsistencyStatus(
        consistencyStatus
        );
        
        // Create explanation for dashboard
        
        String consistencyReason;
        
        if ("MATCH".equals(consistencyStatus)) {
                consistencyReason =
                        "Text complaint category and image analysis identify the same type of civic problem.";
        }
        else if ("RELATED".equals(consistencyStatus)) {
                consistencyReason =
                        "Text complaint and image analysis identify related civic infrastructure problems.";
        }
        else {
                consistencyReason =
                        "Text complaint category and image analysis identify different types of civic problems.";
        }
        savedComplaint.setAiConsistencyReason(
        consistencyReason
        );
        
        // Save image analysis + consistency results
        savedComplaint =
        complaintRepository.save(
                savedComplaint
        );
        }
        sendRegistrationEmailSafely(savedComplaint);
        return savedComplaint;
    }

    private void sendRegistrationEmailSafely(Complaint complaint) {
        try {
                emailNotificationService.sendComplaintRegisteredEmail(complaint);
                logger.info(
                        "Complaint registration email processed for complaint ID {}",
                        complaint.getId()
                );
        } catch (Exception e) {
                logger.error(
                        "Failed to send email for complaint ID {}",
                        complaint.getId(),
                        e
                );
        }
    }


    // =========================================================
    // GET ALL COMPLAINTS
    // =========================================================

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }
    
    public List<Complaint> getComplaintsByCitizenEmail(String email) {
        return complaintRepository.findByCitizenEmail(email);
    }

    public Complaint updateStatus(Long id, String status) {

    Complaint complaint = complaintRepository
            .findById(id)
            .orElseThrow(() ->
                    new RuntimeException(
                            "Complaint not found"
                    )
            );

    complaint.setStatus(status.toUpperCase());

    return complaintRepository.save(complaint);
    }
    
    public Complaint getComplaintById(Long id){
        return complaintRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Complaint not found")
                );
        }
}