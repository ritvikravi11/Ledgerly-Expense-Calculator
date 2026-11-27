package com.expensetracker.dto;

import java.math.BigDecimal;

public record AuthResponse(
        String token,
        String tokenType,
        UserInfo user) {

    public record UserInfo(
            Long id,
            String name,
            String email,
            BigDecimal monthlyBudget) {
    }
}
