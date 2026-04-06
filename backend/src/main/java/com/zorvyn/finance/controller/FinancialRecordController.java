package com.zorvyn.finance.controller;

import com.zorvyn.finance.dto.request.CreateRecordRequest;
import com.zorvyn.finance.dto.request.RecordFilterRequest;
import com.zorvyn.finance.dto.request.UpdateRecordRequest;
import com.zorvyn.finance.dto.response.RecordDTO;
import com.zorvyn.finance.service.FinancialRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/records")
@RequiredArgsConstructor
@Tag(name = "Financial Records")
public class FinancialRecordController {

    private final FinancialRecordService financialRecordService;

    @Operation(summary = "Create a new financial record")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<RecordDTO> createRecord(
            @Valid @RequestBody CreateRecordRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        RecordDTO record = financialRecordService.createRecord(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(record);
    }

    @Operation(summary = "Get financial records with filtering and pagination")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST','VIEWER')")
    public ResponseEntity<Page<RecordDTO>> getRecords(
            @ModelAttribute RecordFilterRequest filterRequest,
            Pageable pageable) {
        Page<RecordDTO> records = financialRecordService.getAllRecords(filterRequest, pageable);
        return ResponseEntity.ok(records);
    }

    @Operation(summary = "Get a financial record by ID")
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','ANALYST','VIEWER')")
    public ResponseEntity<RecordDTO> getRecordById(@PathVariable Long id) {
        RecordDTO record = financialRecordService.getRecordById(id);
        return ResponseEntity.ok(record);
    }

    @Operation(summary = "Update a financial record")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<RecordDTO> updateRecord(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRecordRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        RecordDTO record = financialRecordService.updateRecord(id, request, userDetails.getUsername());
        return ResponseEntity.ok(record);
    }

    @Operation(summary = "Delete a financial record")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteRecord(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        financialRecordService.deleteRecord(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
