package com.zorvyn.finance.controller;

import com.zorvyn.finance.dto.response.CategoryBreakdown;
import com.zorvyn.finance.dto.response.DashboardSummary;
import com.zorvyn.finance.dto.response.MonthlyTrend;
import com.zorvyn.finance.dto.response.RecordDTO;
import com.zorvyn.finance.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard & Analytics")
public class DashboardController {

    private final DashboardService dashboardService;

    @Operation(summary = "Get dashboard summary with key financial metrics")
    @GetMapping("/summary")
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')")
    public ResponseEntity<DashboardSummary> getSummary() {
        DashboardSummary summary = dashboardService.getSummary();
        return ResponseEntity.ok(summary);
    }

    @Operation(summary = "Get financial breakdown by category")
    @GetMapping("/category-breakdown")
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')")
    public ResponseEntity<List<CategoryBreakdown>> getCategoryBreakdown() {
        List<CategoryBreakdown> breakdown = dashboardService.getCategoryBreakdown();
        return ResponseEntity.ok(breakdown);
    }

    @Operation(summary = "Get monthly financial trends")
    @GetMapping("/monthly-trends")
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST')")
    public ResponseEntity<List<MonthlyTrend>> getMonthlyTrends() {
        List<MonthlyTrend> trends = dashboardService.getMonthlyTrends();
        return ResponseEntity.ok(trends);
    }

    @Operation(summary = "Get recent financial activity")
    @GetMapping("/recent-activity")
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST','VIEWER')")
    public ResponseEntity<List<RecordDTO>> getRecentActivity() {
        List<RecordDTO> activity = dashboardService.getRecentActivity();
        return ResponseEntity.ok(activity);
    }
}
