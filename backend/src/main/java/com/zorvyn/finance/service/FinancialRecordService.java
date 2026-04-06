package com.zorvyn.finance.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.zorvyn.finance.dto.request.CreateRecordRequest;
import com.zorvyn.finance.dto.request.RecordFilterRequest;
import com.zorvyn.finance.dto.request.UpdateRecordRequest;
import com.zorvyn.finance.dto.response.RecordDTO;
import com.zorvyn.finance.entity.FinancialRecord;
import com.zorvyn.finance.entity.User;
import com.zorvyn.finance.entity.enums.AuditAction;
import com.zorvyn.finance.exception.ResourceNotFoundException;
import com.zorvyn.finance.repository.FinancialRecordRepository;
import com.zorvyn.finance.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class FinancialRecordService {

    private final FinancialRecordRepository financialRecordRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final ObjectMapper objectMapper;

    public RecordDTO createRecord(CreateRecordRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));

        FinancialRecord record = FinancialRecord.builder()
                .amount(request.getAmount())
                .type(request.getType())
                .category(request.getCategory())
                .description(request.getDescription())
                .recordDate(request.getRecordDate())
                .createdBy(user)
                .build();

        FinancialRecord savedRecord = financialRecordRepository.save(record);

        auditLogService.logAction(username, AuditAction.CREATE, "FinancialRecord",
                savedRecord.getId(), null, toJson(savedRecord));

        log.info("Financial record #{} created by {}", savedRecord.getId(), username);

        return mapToDTO(savedRecord);
    }

    public Page<RecordDTO> getAllRecords(RecordFilterRequest filter, Pageable pageable) {
        Specification<FinancialRecord> spec = buildSpecification(filter);
        return financialRecordRepository.findAll(spec, pageable)
                .map(this::mapToDTO);
    }

    public RecordDTO getRecordById(Long id) {
        FinancialRecord record = financialRecordRepository.findById(id)
                .filter(r -> !r.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("FinancialRecord", "id", id));
        return mapToDTO(record);
    }

    public RecordDTO updateRecord(Long id, UpdateRecordRequest request, String username) {
        FinancialRecord record = financialRecordRepository.findById(id)
                .filter(r -> !r.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("FinancialRecord", "id", id));

        String oldValue = toJson(record);

        if (request.getAmount() != null) {
            record.setAmount(request.getAmount());
        }
        if (request.getType() != null) {
            record.setType(request.getType());
        }
        if (request.getCategory() != null) {
            record.setCategory(request.getCategory());
        }
        if (request.getDescription() != null) {
            record.setDescription(request.getDescription());
        }
        if (request.getRecordDate() != null) {
            record.setRecordDate(request.getRecordDate());
        }

        FinancialRecord savedRecord = financialRecordRepository.save(record);

        auditLogService.logAction(username, AuditAction.UPDATE, "FinancialRecord",
                id, oldValue, toJson(savedRecord));

        log.info("Financial record #{} updated by {}", id, username);

        return mapToDTO(savedRecord);
    }

    public void deleteRecord(Long id, String username) {
        FinancialRecord record = financialRecordRepository.findById(id)
                .filter(r -> !r.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("FinancialRecord", "id", id));

        record.setDeleted(true);
        financialRecordRepository.save(record);

        auditLogService.logAction(username, AuditAction.DELETE, "FinancialRecord",
                id, null, null);

        log.info("Financial record #{} soft-deleted by {}", id, username);
    }

    private RecordDTO mapToDTO(FinancialRecord record) {
        return RecordDTO.builder()
                .id(record.getId())
                .amount(record.getAmount())
                .type(record.getType().name())
                .category(record.getCategory())
                .description(record.getDescription())
                .recordDate(record.getRecordDate())
                .createdByUsername(record.getCreatedBy().getUsername())
                .createdById(record.getCreatedBy().getId())
                .createdAt(record.getCreatedAt())
                .updatedAt(record.getUpdatedAt())
                .build();
    }

    private Specification<FinancialRecord> buildSpecification(RecordFilterRequest filter) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Always filter out deleted records
            predicates.add(criteriaBuilder.isFalse(root.get("isDeleted")));

            if (filter != null) {
                if (filter.getType() != null) {
                    predicates.add(criteriaBuilder.equal(root.get("type"), filter.getType()));
                }
                if (filter.getCategory() != null && !filter.getCategory().isBlank()) {
                    predicates.add(criteriaBuilder.equal(root.get("category"), filter.getCategory()));
                }
                if (filter.getStartDate() != null) {
                    predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                            root.get("recordDate"), filter.getStartDate()));
                }
                if (filter.getEndDate() != null) {
                    predicates.add(criteriaBuilder.lessThanOrEqualTo(
                            root.get("recordDate"), filter.getEndDate()));
                }
                if (filter.getMinAmount() != null) {
                    predicates.add(criteriaBuilder.greaterThanOrEqualTo(
                            root.get("amount"), filter.getMinAmount()));
                }
                if (filter.getMaxAmount() != null) {
                    predicates.add(criteriaBuilder.lessThanOrEqualTo(
                            root.get("amount"), filter.getMaxAmount()));
                }
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            log.warn("Failed to serialize object to JSON", e);
            return obj.toString();
        }
    }
}
