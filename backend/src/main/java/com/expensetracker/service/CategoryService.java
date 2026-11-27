package com.expensetracker.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expensetracker.dto.CategoryRequest;
import com.expensetracker.dto.CategoryResponse;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.User;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    public CategoryService(
            CategoryRepository categoryRepository,
            TransactionRepository transactionRepository,
            CurrentUserService currentUserService) {
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategories() {
        User user = currentUserService.getCurrentUser();
        return categoryRepository.findAllByUser_IdOrderByNameAsc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategory(Long id) {
        return toResponse(findCategory(id));
    }

    public CategoryResponse createCategory(CategoryRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = new Category(user, request.name().trim(), request.type(), request.colorHex());
        return toResponse(categoryRepository.save(category));
    }

    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = findCategory(id, user);
        if (transactionRepository.existsByCategory_IdAndTypeNot(id, request.type())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Category type conflicts with existing transactions");
        }
        category.setName(request.name().trim());
        category.setType(request.type());
        category.setColorHex(request.colorHex());
        return toResponse(categoryRepository.save(category));
    }

    public void deleteCategory(Long id) {
        User user = currentUserService.getCurrentUser();
        Category category = findCategory(id, user);
        if (transactionRepository.existsByCategory_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Cannot delete a category with transactions");
        }
        categoryRepository.delete(category);
    }

    private Category findCategory(Long id) {
        return findCategory(id, currentUserService.getCurrentUser());
    }

    private Category findCategory(Long id, User user) {
        return categoryRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
    }

    private CategoryResponse toResponse(Category category) {
        return new CategoryResponse(
                category.getId(),
                category.getName(),
                category.getType(),
                category.getColorHex());
    }
}
