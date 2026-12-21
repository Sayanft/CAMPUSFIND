package com.campusfind.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "item_reports")
public class ItemReport {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 12)
    private String reportType;
    @Column(nullable = false, length = 100)
    private String title;
    @Column(nullable = false, length = 60)
    private String category;
    @Column(nullable = false, length = 1200)
    private String description;
    @Column(nullable = false, length = 120)
    private String location;
    @Column(nullable = false)
    private LocalDate eventDate;
    @Column(nullable = false, length = 80)
    private String reporterName;
    @Column(nullable = false, length = 140)
    private String reporterEmail;
    @Column(length = 240)
    private String verificationQuestion;
    @Column(length = 240)
    private String verificationAnswer;
    @Column(nullable = false, length = 30)
    private String status = "OPEN";
    @Column(nullable = false)
    private boolean sampleData = false;
    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public ItemReport() {}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public LocalDate getEventDate() { return eventDate; }
    public void setEventDate(LocalDate eventDate) { this.eventDate = eventDate; }
    public String getReporterName() { return reporterName; }
    public void setReporterName(String reporterName) { this.reporterName = reporterName; }
    public String getReporterEmail() { return reporterEmail; }
    public void setReporterEmail(String reporterEmail) { this.reporterEmail = reporterEmail; }
    public String getVerificationQuestion() { return verificationQuestion; }
    public void setVerificationQuestion(String verificationQuestion) { this.verificationQuestion = verificationQuestion; }
    public String getVerificationAnswer() { return verificationAnswer; }
    public void setVerificationAnswer(String verificationAnswer) { this.verificationAnswer = verificationAnswer; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public boolean isSampleData() { return sampleData; }
    public void setSampleData(boolean sampleData) { this.sampleData = sampleData; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
