package com.aipubliccomplaint.complaintservice.service;

import com.aipubliccomplaint.complaintservice.entity.Complaint;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger logger =
            LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public EmailNotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendComplaintRegisteredEmail(Complaint complaint) {

        if (complaint.getCitizenEmail() == null
                || complaint.getCitizenEmail().isBlank()) {

            logger.warn(
                    "Cannot send confirmation email: citizen email is missing for complaint ID {}",
                    complaint.getId()
            );
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(complaint.getCitizenEmail());
        message.setSubject(
                "Your Complaint Has Been Registered - #"
                        + complaint.getId()
        );

        message.setText(
                "Dear Citizen,\n\n"
                + "Your complaint has been submitted successfully.\n\n"
                + "Complaint ID: " + complaint.getId() + "\n"
                + "Title: " + complaint.getTitle() + "\n"
                + "Category: " + complaint.getCategory() + "\n"
                + "Severity: " + complaint.getSeverity() + "\n"
                + "Department: " + complaint.getDepartment() + "\n"
                + "Status: " + complaint.getStatus() + "\n\n"
                + "You can log in to the Public Complaint System "
                + "to track your complaint.\n\n"
                + "Regards,\n"
                + "Public Complaint Management System"
        );

        mailSender.send(message);

        logger.info(
                "Confirmation email sent successfully for complaint ID {}",
                complaint.getId()
        );
    }
}