package com.expensetracker.dto;

import java.math.BigDecimal;

import com.expensetracker.entity.TransactionType;

public record CategoryBreakdownResponse(
        Long categoryId,
        String categoryName,
        TransactionType type,
        BigDecimal totalAmount) {
}
