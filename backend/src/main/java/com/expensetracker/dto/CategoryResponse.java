package com.expensetracker.dto;

import com.expensetracker.entity.TransactionType;

public record CategoryResponse(
        Long id,
        String name,
        TransactionType type,
        String colorHex) {
}
