package com.expensetracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.expensetracker.entity.PaymentMethod;
import com.expensetracker.entity.TransactionType;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record TransactionCreateRequest(
        @NotNull Long categoryId,
        @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal amount,
        @NotNull TransactionType type,
        @NotNull LocalDate transactionDate,
        @NotNull PaymentMethod paymentMethod,
        @Size(max = 500) String note) {
}
