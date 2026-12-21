package com.campusfind.controller;

import com.campusfind.model.ClaimRequest;
import com.campusfind.model.ItemReport;
import com.campusfind.repository.ClaimRequestRepository;
import com.campusfind.repository.ItemReportRepository;
import com.campusfind.service.MatchingService;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.Locale;

@Controller
public class PortalController {
    private final ItemReportRepository reports;
    private final ClaimRequestRepository claims;
    private final MatchingService matching;

    public PortalController(ItemReportRepository reports, ClaimRequestRepository claims, MatchingService matching) {
        this.reports = reports; this.claims = claims; this.matching = matching;
    }

    @GetMapping({"/browse", "/demo/browse"})
    public String browse(Model model) {
        var all = reports.findAllByOrderByCreatedAtDesc();
        model.addAttribute("reports", all);
        model.addAttribute("matches", matching.suggest(all));
        model.addAttribute("lostCount", reports.countByReportType("LOST"));
        model.addAttribute("foundCount", reports.countByReportType("FOUND"));
        return "browse";
    }

    @GetMapping({"/report", "/demo/report"})
    public String report(Model model) { model.addAttribute("today", LocalDate.now()); return "report"; }

    @PostMapping("/report")
    public String submitReport(@RequestParam String reportType, @RequestParam String title,
            @RequestParam String category, @RequestParam String description, @RequestParam String location,
            @RequestParam LocalDate eventDate, @RequestParam String reporterName, @RequestParam String reporterEmail,
            @RequestParam(required=false) String verificationQuestion,
            @RequestParam(required=false) String verificationAnswer, Model model) {
        if (!reportType.equals("LOST") && !reportType.equals("FOUND")) return "redirect:/report?error=type";
        if (title.isBlank() || description.isBlank() || location.isBlank() || reporterName.isBlank() || reporterEmail.isBlank())
            return "redirect:/report?error=required";
        if (reportType.equals("FOUND") && (verificationQuestion == null || verificationQuestion.isBlank() || verificationAnswer == null || verificationAnswer.isBlank()))
            return "redirect:/report?error=verification";
        ItemReport r = new ItemReport(); r.setReportType(reportType); r.setTitle(title.trim()); r.setCategory(category);
        r.setDescription(description.trim()); r.setLocation(location.trim()); r.setEventDate(eventDate);
        r.setReporterName(reporterName.trim()); r.setReporterEmail(reporterEmail.trim());
        r.setVerificationQuestion(verificationQuestion); r.setVerificationAnswer(verificationAnswer);
        r.setStatus("OPEN"); reports.save(r);
        return "redirect:/browse?created=1";
    }

    @GetMapping("/claim/{id}")
    public String claimPage(@PathVariable Long id, Model model) {
        ItemReport report = reports.findById(id).orElse(null);
        if (report == null || !"FOUND".equals(report.getReportType()) || !"OPEN".equals(report.getStatus())) return "redirect:/browse?claimUnavailable=1";
        model.addAttribute("report", report); return "claim";
    }

    @PostMapping("/claim/{id}")
    public String submitClaim(@PathVariable Long id, @RequestParam String claimantName,
            @RequestParam String claimantEmail, @RequestParam String answer) {
        ItemReport report = reports.findById(id).orElse(null);
        if (report == null || !"FOUND".equals(report.getReportType()) || !"OPEN".equals(report.getStatus())) return "redirect:/browse?claimUnavailable=1";
        ClaimRequest claim = new ClaimRequest(); claim.setReport(report); claim.setClaimantName(claimantName.trim());
        claim.setClaimantEmail(claimantEmail.trim()); claim.setAnswer(answer.trim());
        boolean correct = normalize(answer).equals(normalize(report.getVerificationAnswer()));
        claim.setStatus(correct ? "VERIFIED - REVIEW" : "FAILED VERIFICATION");
        if (correct) report.setStatus("CLAIM_PENDING_REVIEW");
        claims.save(claim); reports.save(report);
        return "redirect:/dashboard?claimSubmitted=1";
    }

    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        model.addAttribute("reports", reports.findAllByOrderByCreatedAtDesc());
        model.addAttribute("claims", claims.findAllByOrderByCreatedAtDesc());
        model.addAttribute("total", reports.count());
        model.addAttribute("lost", reports.countByReportType("LOST"));
        model.addAttribute("found", reports.countByReportType("FOUND"));
        model.addAttribute("returned", reports.countByStatus("RETURNED"));
        return "dashboard";
    }

    @GetMapping("/admin")
    public String admin(Model model) {
        model.addAttribute("reports", reports.findAllByOrderByCreatedAtDesc());
        model.addAttribute("claims", claims.findAllByOrderByCreatedAtDesc());
        return "admin";
    }

    @PostMapping("/admin/report/{id}/status")
    public String updateReportStatus(@PathVariable Long id, @RequestParam String status) {
        ItemReport r = reports.findById(id).orElse(null);
        if (r != null && allowedStatus(status)) { r.setStatus(status); reports.save(r); }
        return "redirect:/admin";
    }

    @PostMapping("/admin/claim/{id}/status")
    @Transactional
    public String updateClaimStatus(@PathVariable Long id, @RequestParam String status) {
        ClaimRequest c = claims.findById(id).orElse(null);
        if (c != null && (status.equals("APPROVED") || status.equals("DISPUTED") || status.equals("REJECTED"))) {
            c.setStatus(status); claims.save(c);
            if (status.equals("APPROVED")) c.getReport().setStatus("RETURNED");
            else if (status.equals("DISPUTED")) c.getReport().setStatus("DISPUTED");
            else c.getReport().setStatus("OPEN");
            reports.save(c.getReport());
        }
        return "redirect:/admin";
    }

    private boolean allowedStatus(String s) {
        return s.equals("OPEN") || s.equals("RETURNED") || s.equals("DISPUTED") || s.equals("CLAIM_PENDING_REVIEW") || s.equals("CLOSED");
    }
    private String normalize(String s) { return s == null ? "" : s.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", ""); }
}
