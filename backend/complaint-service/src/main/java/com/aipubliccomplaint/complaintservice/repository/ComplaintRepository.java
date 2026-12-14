package com.aipubliccomplaint.complaintservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.aipubliccomplaint.complaintservice.entity.Complaint;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByCitizenEmail(String citizenEmail);
}