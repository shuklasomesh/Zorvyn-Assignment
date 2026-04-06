package com.zorvyn.finance.dto.response;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecordDTO {

    private Long id;
    private BigDecimal amount;
    private String type;
    private String category;
    private String description;
    private LocalDate recordDate;
    private String createdByUsername;
    private Long createdById;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
