
package com.spendwise.spendwise.service;

import com.spendwise.spendwise.model.Category;
import com.spendwise.spendwise.repository.CategoryRepository;
import com.spendwise.spendwise.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ExpenseRepository expenseRepository;

    public CategoryService(
            CategoryRepository categoryRepository,
            ExpenseRepository expenseRepository) {
        this.categoryRepository = categoryRepository;
        this.expenseRepository = expenseRepository;
    }

    // Add a new category
    public Category addCategory(Category category) {
        validateCategory(category);

        String name = category.getName().trim();

        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new IllegalArgumentException(
                    "Category already exists: " + name
            );
        }

        category.setName(name);
        return categoryRepository.save(category);
    }

    // Get all categories
    @Transactional(readOnly = true)
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // Get category by ID
    @Transactional(readOnly = true)
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Category not found: " + id
                        ));
    }

    // Update a category
    public Category updateCategory(Long id, Category updatedCategory) {
        validateCategory(updatedCategory);

        Category existingCategory = getCategoryById(id);
        String newName = updatedCategory.getName().trim();

        boolean duplicateExists = categoryRepository
                .findByNameIgnoreCase(newName)
                .filter(category -> !category.getId().equals(id))
                .isPresent();

        if (duplicateExists) {
            throw new IllegalArgumentException(
                    "Category already exists: " + newName
            );
        }

        String oldName = existingCategory.getName();

        existingCategory.setName(newName);
        existingCategory.setDescription(
                updatedCategory.getDescription()
        );

        // Keep existing expenses linked to the renamed category
        if (!oldName.equalsIgnoreCase(newName)) {
            expenseRepository.findByCategoryIgnoreCase(oldName)
                    .forEach(expense -> {
                        expense.setCategory(newName);
                        expenseRepository.save(expense);
                    });
        }

        return categoryRepository.save(existingCategory);
    }

    // Delete a category
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);

        boolean categoryInUse = !expenseRepository
                .findByCategoryIgnoreCase(category.getName())
                .isEmpty();

        if (categoryInUse) {
            throw new IllegalArgumentException(
                    "This category is used by existing expenses. " +
                    "Change those expenses before deleting the category."
            );
        }

        categoryRepository.delete(category);
    }

    // Validate category details
    private void validateCategory(Category category) {
        if (category == null) {
            throw new IllegalArgumentException(
                    "Category cannot be empty"
            );
        }

        if (category.getName() == null ||
                category.getName().isBlank()) {
            throw new IllegalArgumentException(
                    "Category name is required"
            );
        }
    }
}
