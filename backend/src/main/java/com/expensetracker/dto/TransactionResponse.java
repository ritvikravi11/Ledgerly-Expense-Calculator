package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.expensetracker.entity.PaymentMethod;
import com.expensetracker.entity.TransactionType;

public record TransactionResponse(
        Long id,
        Long categoryId,
        String categoryName,
        BigDecimal amount,
        TransactionType type,
        LocalDate transactionDate,
        PaymentMethod paymentMethod,
        String note) {
}
