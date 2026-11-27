package com.expensetracker.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.expensetracker.dto.AuthResponse;
import com.expensetracker.dto.RegisterRequest;
import com.expensetracker.entity.User;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.UserRepository;
import com.expensetracker.security.JwtService;

class AuthServiceTest {

    @Test
    void registrationHashesPasswordSeedsCategoriesAndReturnsToken() {
        UserRepository userRepository = mock(UserRepository.class);
        CategoryRepository categoryRepository = mock(CategoryRepository.class);
        BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        UserDetailsService userDetailsService = mock(UserDetailsService.class);
        JwtService jwtService = mock(JwtService.class);
        when(userRepository.existsByEmailIgnoreCase("jane@example.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User savedUser = invocation.getArgument(0);
            savedUser.setId(42L);
            return savedUser;
        });
        when(userDetailsService.loadUserByUsername("jane@example.com"))
                .thenReturn(org.springframework.security.core.userdetails.User
                        .withUsername("jane@example.com")
                        .password("encoded-password")
                        .roles("USER")
                        .build());
        when(jwtService.generateToken(any(UserDetails.class), eq(42L))).thenReturn("signed-token");

        AuthService authService = new AuthService(
                userRepository,
                categoryRepository,
                passwordEncoder,
                userDetailsService,
                jwtService);

        AuthResponse response = authService.register(new RegisterRequest(
                "Jane Doe",
                " Jane@Example.com ",
                "a-secure-password",
                new BigDecimal("2500.00")));

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();
        assertEquals("jane@example.com", savedUser.getEmail());
        assertNotEquals("a-secure-password", savedUser.getPasswordHash());
        assertTrue(passwordEncoder.matches("a-secure-password", savedUser.getPasswordHash()));
        verify(categoryRepository).saveAll(anyList());
        assertEquals("signed-token", response.token());
        assertEquals(42L, response.user().id());
        assertEquals("Jane Doe", response.user().name());
    }
}
