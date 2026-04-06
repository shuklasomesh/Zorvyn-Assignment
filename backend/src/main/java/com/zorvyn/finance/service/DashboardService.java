package com.zorvyn.finance.service;

import com.zorvyn.finance.dto.response.CategoryBreakdown;
import com.zorvyn.finance.dto.response.DashboardSummary;
import com.zorvyn.finance.dto.response.MonthlyTrend;
import com.zorvyn.finance.dto.response.RecordDTO;
import com.zorvyn.finance.entity.FinancialRecord;
import com.zorvyn.finance.entity.enums.RecordType;
import com.zorvyn.finance.repository.FinancialRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final FinancialRecordRepository financialRecordRepository;

    public DashboardSummary getSummary() {
        BigDecimal totalIncome = financialRecordRepository.sumAmountByType(RecordType.INCOME);
        BigDecimal totalExpenses = financialRecordRepository.sumAmountByType(RecordType.EXPENSE);
        BigDecimal netBalance = totalIncome.subtract(totalExpenses);

        List<FinancialRecord> allRecords = financialRecordRepository.findByIsDeletedFalse();
        long totalRecords = allRecords.size();
        long incomeCount = allRecords.stream().filter(r -> r.getType() == RecordType.INCOME).count();
        long expenseCount = allRecords.stream().filter(r -> r.getType() == RecordType.EXPENSE).count();

        return DashboardSummary.builder()
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .netBalance(netBalance)
                .totalRecords(totalRecords)
                .incomeCount(incomeCount)
                .expenseCount(expenseCount)
                .build();
    }

    public List<CategoryBreakdown> getCategoryBreakdown() {
        List<Object[]> results = financialRecordRepository.getCategoryBreakdown();
        return results.stream()
                .map(row -> CategoryBreakdown.builder()
                        .category((String) row[0])
                        .total((BigDecimal) row[1])
                        .count((Long) row[2])
                        .type(((RecordType) row[3]).name())
                        .build())
                .collect(Collectors.toList());
    }

    public List<MonthlyTrend> getMonthlyTrends() {
        List<Object[]> results = financialRecordRepository.getMonthlyTrends();
        return results.stream()
                .map(row -> {
                    int year = ((Number) row[0]).intValue();
                    int month = ((Number) row[1]).intValue();
                    BigDecimal income = (BigDecimal) row[2];
                    BigDecimal expenses = (BigDecimal) row[3];
                    BigDecimal net = income.subtract(expenses);

                    return MonthlyTrend.builder()
                            .month(String.format("%d-%02d", year, month))
                            .income(income)
                            .expenses(expenses)
                            .net(net)
                            .build();
                })
                .collect(Collectors.toList());
    }

    public List<RecordDTO> getRecentActivity() {
        return financialRecordRepository.findTop10ByIsDeletedFalseOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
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
}
