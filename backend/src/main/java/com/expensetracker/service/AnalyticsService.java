package com.expensetracker.service;

import java.math.BigDecimal;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.CategoryBreakdownResponse;
import com.expensetracker.dto.SummaryResponse;
import com.expensetracker.entity.User;
import com.expensetracker.entity.TransactionType;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.repository.TransactionRepository.MonthlyCategoryTotal;

@Service
public class AnalyticsService {

    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    public AnalyticsService(
            TransactionRepository transactionRepository,
            CurrentUserService currentUserService) {
        this.transactionRepository = transactionRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public SummaryResponse getMonthlySummary(int month, int year) {
        User user = currentUserService.getCurrentUser();
        YearMonth requestedMonth;
        try {
            requestedMonth = YearMonth.of(year, month);
        } catch (DateTimeException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid month or year", exception);
        }

        LocalDate startDate = requestedMonth.atDay(1);
        LocalDate endDate = requestedMonth.plusMonths(1).atDay(1);
        List<MonthlyCategoryTotal> totals = transactionRepository.sumMonthlyTotalsByCategoryAndType(
                user.getId(), startDate, endDate);

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        List<CategoryBreakdownResponse> categoryBreakdown = new ArrayList<>();

        for (MonthlyCategoryTotal total : totals) {
            if (total.getType() == TransactionType.INCOME) {
                totalIncome = totalIncome.add(total.getTotalAmount());
            } else {
                totalExpense = totalExpense.add(total.getTotalAmount());
            }
            categoryBreakdown.add(new CategoryBreakdownResponse(
                    total.getCategoryId(),
                    total.getCategoryName(),
                    total.getType(),
                    total.getTotalAmount()));
        }

        return new SummaryResponse(
                totalIncome,
                totalExpense,
                totalIncome.subtract(totalExpense),
                categoryBreakdown);
    }
}
