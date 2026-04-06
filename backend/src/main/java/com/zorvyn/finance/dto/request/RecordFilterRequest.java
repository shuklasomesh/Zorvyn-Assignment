package com.zorvyn.finance.dto.request;

import com.zorvyn.finance.entity.enums.RecordType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecordFilterRequest {

    private RecordType type;
    private String category;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal minAmount;
    private BigDecimal maxAmount;
}
