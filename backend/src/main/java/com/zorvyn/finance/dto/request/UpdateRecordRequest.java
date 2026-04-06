package com.zorvyn.finance.dto.request;

import com.zorvyn.finance.entity.enums.RecordType;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateRecordRequest {

    @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    private RecordType type;

    @Size(max = 50, message = "Category must not exceed 50 characters")
    private String category;

    private String description;

    private LocalDate recordDate;
}
