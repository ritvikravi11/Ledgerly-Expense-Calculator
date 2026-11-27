package com.expensetracker.service;

import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.TransactionCreateRequest;
import com.expensetracker.dto.TransactionResponse;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.User;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;

@Service
@Transactional
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final CurrentUserService currentUserService;

    public TransactionService(
            TransactionRepository transactionRepository,
            CategoryRepository categoryRepository,
            CurrentUserService currentUserService) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactions(int month, int year, Long categoryId) {
        User user = currentUserService.getCurrentUser();
        YearMonth requestedMonth = toYearMonth(month, year);
        LocalDate startDate = requestedMonth.atDay(1);
        LocalDate endDate = requestedMonth.plusMonths(1).atDay(1);

        if (categoryId != null) {
            categoryRepository.findByIdAndUser_Id(categoryId, user.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
            return transactionRepository
                    .findAllByUser_IdAndCategory_IdAndTransactionDateGreaterThanEqualAndTransactionDateLessThanOrderByTransactionDateDescIdDesc(
                            user.getId(), categoryId, startDate, endDate)
                    .stream()
                    .map(this::toResponse)
                    .toList();
        }

        return transactionRepository
                .findAllByUser_IdAndTransactionDateGreaterThanEqualAndTransactionDateLessThanOrderByTransactionDateDescIdDesc(
                        user.getId(), startDate, endDate)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public TransactionResponse createTransaction(TransactionCreateRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = categoryRepository.findByIdAndUser_Id(request.categoryId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        if (category.getType() != request.type()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Transaction type must match its category type");
        }

        Transaction transaction = new Transaction(
                user,
                category,
                request.amount(),
                request.type(),
                request.transactionDate(),
                request.paymentMethod(),
                request.note());
        return toResponse(transactionRepository.save(transaction));
    }

    public void deleteTransaction(Long id) {
        User user = currentUserService.getCurrentUser();
        Transaction transaction = transactionRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction not found"));
        transactionRepository.delete(transaction);
    }

    private YearMonth toYearMonth(int month, int year) {
        try {
            return YearMonth.of(year, month);
        } catch (DateTimeException exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid month or year", exception);
        }
    }

    private TransactionResponse toResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getCategory().getId(),
                transaction.getCategory().getName(),
                transaction.getAmount(),
                transaction.getType(),
                transaction.getTransactionDate(),
                transaction.getPaymentMethod(),
                transaction.getNote());
    }
}
