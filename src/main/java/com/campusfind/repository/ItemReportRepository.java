package com.campusfind.repository;

import com.campusfind.model.ItemReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItemReportRepository extends JpaRepository<ItemReport, Long> {
    List<ItemReport> findAllByOrderByCreatedAtDesc();
    long countByReportType(String reportType);
    long countByStatus(String status);
}
