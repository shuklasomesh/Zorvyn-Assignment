package com.zorvyn.finance.repository;

import com.zorvyn.finance.entity.FinancialRecord;
import com.zorvyn.finance.entity.enums.RecordType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface FinancialRecordRepository extends JpaRepository<FinancialRecord, Long>,
        JpaSpecificationExecutor<FinancialRecord> {

    Page<FinancialRecord> findByIsDeletedFalse(Pageable pageable);

    List<FinancialRecord> findByIsDeletedFalse();

    @Query("SELECT COALESCE(SUM(r.amount), 0) FROM FinancialRecord r " +
            "WHERE r.type = :type AND r.isDeleted = false")
    BigDecimal sumAmountByType(@Param("type") RecordType type);

    @Query("SELECT r.category, SUM(r.amount), COUNT(r), r.type " +
            "FROM FinancialRecord r " +
            "WHERE r.isDeleted = false " +
            "GROUP BY r.category, r.type")
    List<Object[]> getCategoryBreakdown();

    @Query("SELECT FUNCTION('YEAR', r.recordDate), FUNCTION('MONTH', r.recordDate), " +
            "SUM(CASE WHEN r.type = 'INCOME' THEN r.amount ELSE 0 END), " +
            "SUM(CASE WHEN r.type = 'EXPENSE' THEN r.amount ELSE 0 END) " +
            "FROM FinancialRecord r " +
            "WHERE r.isDeleted = false " +
            "GROUP BY FUNCTION('YEAR', r.recordDate), FUNCTION('MONTH', r.recordDate) " +
            "ORDER BY FUNCTION('YEAR', r.recordDate), FUNCTION('MONTH', r.recordDate)")
    List<Object[]> getMonthlyTrends();

    List<FinancialRecord> findTop10ByIsDeletedFalseOrderByCreatedAtDesc();
}
