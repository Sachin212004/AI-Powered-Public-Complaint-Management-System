package com.aipubliccomplaint.complaintservice.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.aipubliccomplaint.complaintservice.entity.Complaint;
import com.aipubliccomplaint.complaintservice.service.AIService;
import com.aipubliccomplaint.complaintservice.service.ComplaintService;

@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174"
})
@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;
    private final AIService aiService;

    public ComplaintController(
            ComplaintService complaintService,
            AIService aiService) {

        this.complaintService = complaintService;
        this.aiService = aiService;
    }


    // =========================================================
    // EXISTING JSON COMPLAINT API
    // =========================================================

    @PostMapping
    public Complaint createComplaint(
            @RequestBody Complaint complaint) {

        return complaintService.createComplaint(complaint);
    }
    
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> getComplaintImage(
        @PathVariable Long id) {

    Complaint complaint =
            complaintService.getComplaintById(id);

    if (complaint.getImageData() == null) {
        return ResponseEntity.notFound().build();
    }

    MediaType mediaType =
            MediaType.APPLICATION_OCTET_STREAM;

    if (complaint.getImageContentType() != null) {
        try {
            mediaType = MediaType.parseMediaType(
                    complaint.getImageContentType()
            );
        } catch (Exception e) {
            mediaType =
                    MediaType.APPLICATION_OCTET_STREAM;
        }
    }

    return ResponseEntity
            .ok()
            .contentType(mediaType)
            .body(complaint.getImageData());
}

    // =========================================================
    // CREATE COMPLAINT WITH IMAGE
    // =========================================================

    @PostMapping(
            value = "/with-image",
            consumes = "multipart/form-data"
    )
    public Complaint createComplaintWithImage(

            @RequestPart("complaint")
            Complaint complaint,

            @RequestPart(value = "image", required = false)
            MultipartFile image) {

        return complaintService.createComplaint(
                complaint,
                image
        );
    }


    // =========================================================
    // GET ALL COMPLAINTS
    // =========================================================

    @GetMapping
    public List<Complaint> getAllComplaints() {

        return complaintService.getAllComplaints();
    }

    @GetMapping("/citizen")
    public List<Complaint> getCitizenComplaints(
        @RequestParam String email) {
            
            return complaintService.getComplaintsByCitizenEmail(email);
        }

    @PutMapping("/{id}/status")
    public Complaint updateStatus(
        @PathVariable Long id,
        @RequestParam String status) {

    return complaintService.updateStatus(id, status);
    }

    // =========================================================
    // STANDALONE IMAGE ANALYSIS
    // =========================================================

    @PostMapping("/analyze-image")
    public Map<String, Object> analyzeImage(
            @RequestParam("image")
            MultipartFile image) {

        return aiService.analyzeImage(image);
    }
}