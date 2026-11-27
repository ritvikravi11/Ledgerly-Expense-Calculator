package com.expensetracker.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.TransactionType;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findAllByUser_IdAndTransactionDateGreaterThanEqualAndTransactionDateLessThanOrderByTransactionDateDescIdDesc(
            Long userId,
            LocalDate startDate,
            LocalDate endDate);

    List<Transaction> findAllByUser_IdAndCategory_IdAndTransactionDateGreaterThanEqualAndTransactionDateLessThanOrderByTransactionDateDescIdDesc(
            Long userId,
            Long categoryId,
            LocalDate startDate,
            LocalDate endDate);

    Optional<Transaction> findByIdAndUser_Id(Long id, Long userId);

    boolean existsByCategory_Id(Long categoryId);

    boolean existsByCategory_IdAndTypeNot(Long categoryId, TransactionType type);

    @Query("""
            SELECT c.id AS categoryId, c.name AS categoryName, SUM(t.amount) AS totalAmount
            FROM Transaction t
            JOIN t.category c
            WHERE t.user.id = :userId
              AND t.type = com.expensetracker.entity.TransactionType.EXPENSE
              AND t.transactionDate >= :startDate
              AND t.transactionDate < :endDate
            GROUP BY c.id, c.name
            """)
    List<MonthlyCategoryExpense> sumMonthlyExpensesByCategory(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("""
            SELECT c.id AS categoryId, c.name AS categoryName,
                   t.type AS type, SUM(t.amount) AS totalAmount
            FROM Transaction t
            JOIN t.category c
            WHERE t.user.id = :userId
              AND t.transactionDate >= :startDate
              AND t.transactionDate < :endDate
            GROUP BY c.id, c.name, t.type
            ORDER BY c.name, t.type
            """)
    List<MonthlyCategoryTotal> sumMonthlyTotalsByCategoryAndType(
            @Param("userId") Long userId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    interface MonthlyCategoryExpense {
        Long getCategoryId();

        String getCategoryName();

        BigDecimal getTotalAmount();
    }

    interface MonthlyCategoryTotal {
        Long getCategoryId();

        String getCategoryName();

        TransactionType getType();

        BigDecimal getTotalAmount();
    }
}
