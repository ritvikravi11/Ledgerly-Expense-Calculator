package com.expensetracker.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.expensetracker.dto.SummaryResponse;
import com.expensetracker.entity.TransactionType;
import com.expensetracker.entity.User;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.repository.TransactionRepository.MonthlyCategoryTotal;

class AnalyticsServiceTest {

    @Test
    void summarizesMonthlyIncomeExpensesAndCategoryTotals() {
        TransactionRepository transactionRepository = mock(TransactionRepository.class);
        CurrentUserService currentUserService = mock(CurrentUserService.class);
        User user = new User("Test User", "test@example.com", "hash", BigDecimal.ZERO);
        user.setId(1L);
        when(currentUserService.getCurrentUser()).thenReturn(user);
        when(transactionRepository.sumMonthlyTotalsByCategoryAndType(
                1L, LocalDate.of(2026, 3, 1), LocalDate.of(2026, 4, 1)))
                .thenReturn(List.of(
                        monthlyTotal(1L, "Salary", TransactionType.INCOME, "125.50"),
                        monthlyTotal(2L, "Food", TransactionType.EXPENSE, "43.20")));

        SummaryResponse summary = new AnalyticsService(transactionRepository, currentUserService)
                .getMonthlySummary(3, 2026);

        assertEquals(new BigDecimal("125.50"), summary.totalIncome());
        assertEquals(new BigDecimal("43.20"), summary.totalExpense());
        assertEquals(new BigDecimal("82.30"), summary.netBalance());
        assertEquals(2, summary.categoryBreakdown().size());
        assertEquals(TransactionType.INCOME, summary.categoryBreakdown().get(0).type());
        assertEquals(TransactionType.EXPENSE, summary.categoryBreakdown().get(1).type());
        verify(transactionRepository).sumMonthlyTotalsByCategoryAndType(
                1L, LocalDate.of(2026, 3, 1), LocalDate.of(2026, 4, 1));
    }

    private MonthlyCategoryTotal monthlyTotal(
            Long categoryId,
            String categoryName,
            TransactionType type,
            String amount) {
        return new MonthlyCategoryTotal() {
            @Override
            public Long getCategoryId() {
                return categoryId;
            }

            @Override
            public String getCategoryName() {
                return categoryName;
            }

            @Override
            public TransactionType getType() {
                return type;
            }

            @Override
            public BigDecimal getTotalAmount() {
                return new BigDecimal(amount);
            }
        };
    }
}
