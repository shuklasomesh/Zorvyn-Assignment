package com.zorvyn.finance.dto.response;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlyTrend {

    private String month;
    private BigDecimal income;
    private BigDecimal expenses;
    private BigDecimal net;
}
