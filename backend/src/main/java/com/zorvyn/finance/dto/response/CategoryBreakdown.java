package com.zorvyn.finance.dto.response;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategoryBreakdown {

    private String category;
    private BigDecimal total;
    private long count;
    private String type;
}
