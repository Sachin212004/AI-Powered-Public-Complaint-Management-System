package com.aipubliccomplaint.complaintservice.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "complaints")
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String category;

    private String department;

    private String citizenEmail;

    private String severity;

    private Double priorityScore;

    // Image analysis fields
    private String imageProblemType;

    private Double imageScore;

    private Double imageScoreMargin;

    // AI text-image consistency result
    @Column(name = "ai_consistency_status")
    private String aiConsistencyStatus;
    
    // Explanation of the consistency result
    @Column(name = "ai_consistency_reason")
    private String aiConsistencyReason;

    // Original uploaded complaint image
    
    @JsonIgnore
    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "image_data", columnDefinition = "bytea")
    private byte[] imageData;
    @JsonIgnore
    @Column(name = "image_content_type")
    private String imageContentType;


    @Column(columnDefinition = "TEXT")
    private String imageModelLabel;

    private String status;

    private Double latitude;

    private Double longitude;

    private String address;

    private Boolean isDuplicate = false;

    private Long duplicateOfId;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public Complaint() {
    }


    // =========================================================
    // CREATE TIMESTAMP
    // =========================================================

    @PrePersist
    protected void onCreate() {

        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();

        if (status == null) {
            status = "SUBMITTED";
        }

        if (isDuplicate == null) {
            isDuplicate = false;
        }
    }


    // =========================================================
    // UPDATE TIMESTAMP
    // =========================================================

    @PreUpdate
    protected void onUpdate() {

        updatedAt = LocalDateTime.now();
    }


    // =========================================================
    // BASIC GETTERS AND SETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }


    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }


    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }


    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDepartment() {
        return department;
    }
    
    public void setDepartment(String department) {
        this.department = department;
    }

    public String getCitizenEmail() {
        return citizenEmail;
    }
    
    public void setCitizenEmail(String citizenEmail) {
        this.citizenEmail = citizenEmail;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }


    public Double getPriorityScore() {
        return priorityScore;
    }

    public void setPriorityScore(Double priorityScore) {
        this.priorityScore = priorityScore;
    }


    // =========================================================
    // IMAGE ANALYSIS GETTERS AND SETTERS
    // =========================================================

    public String getImageProblemType() {
        return imageProblemType;
    }

    public void setImageProblemType(String imageProblemType) {
        this.imageProblemType = imageProblemType;
    }


    public Double getImageScore() {
        return imageScore;
    }

    public void setImageScore(Double imageScore) {
        this.imageScore = imageScore;
    }


    public Double getImageScoreMargin() {
        return imageScoreMargin;
    }

    public void setImageScoreMargin(Double imageScoreMargin) {
        this.imageScoreMargin = imageScoreMargin;
    }


    public String getImageModelLabel() {
        return imageModelLabel;
    }

    public void setImageModelLabel(String imageModelLabel) {
        this.imageModelLabel = imageModelLabel;
    }


    // =========================================================
    // OTHER GETTERS AND SETTERS
    // =========================================================

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }


    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }


    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }


    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }


    public Boolean getIsDuplicate() {
        return isDuplicate;
    }

    public void setIsDuplicate(Boolean duplicate) {
        isDuplicate = duplicate;
    }


    public Long getDuplicateOfId() {
        return duplicateOfId;
    }

    public void setDuplicateOfId(Long duplicateOfId) {
        this.duplicateOfId = duplicateOfId;
    }


    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }


    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public byte[] getImageData() {
        return imageData;
    }
    
    public void setImageData(byte[] imageData) {
        this.imageData = imageData;
    }
    
    public String getImageContentType() {
        return imageContentType;
    }
    
    public void setImageContentType(String imageContentType) {
        this.imageContentType = imageContentType;
    }
    
    public String getAiConsistencyStatus() {
        return aiConsistencyStatus;
    }
    
    public void setAiConsistencyStatus(String aiConsistencyStatus) {
        this.aiConsistencyStatus = aiConsistencyStatus;
    }
    
    public String getAiConsistencyReason() {
        return aiConsistencyReason;
    }
    
    public void setAiConsistencyReason(String aiConsistencyReason) {
        this.aiConsistencyReason = aiConsistencyReason;
    }
}