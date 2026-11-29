
package com.spendwise.spendwise.service;

import com.spendwise.spendwise.model.Budget;
import com.spendwise.spendwise.repository.BudgetRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class BudgetService {

    private final BudgetRepository budgetRepository;

    public BudgetService(BudgetRepository budgetRepository) {
        this.budgetRepository = budgetRepository;
    }

    // Add a new monthly budget
    public Budget addBudget(Budget budget) {
        validateBudget(budget);

        String category = budget.getCategory().trim();

        if (budgetRepository
                .findByCategoryIgnoreCaseAndMonthAndYear(
                        category,
                        budget.getMonth(),
                        budget.getYear()
                ).isPresent()) {
            throw new IllegalArgumentException(
                    "A budget already exists for this category and month."
            );
        }

        budget.setCategory(category);
        return budgetRepository.save(budget);
    }

    // Get all budgets
    @Transactional(readOnly = true)
    public List<Budget> getAllBudgets() {
        return budgetRepository.findAll();
    }

    // Get budgets for a particular month
    @Transactional(readOnly = true)
    public List<Budget> getMonthlyBudgets(int month, int year) {
        validateMonthAndYear(month, year);
        return budgetRepository.findByMonthAndYear(month, year);
    }

    // Get budget by ID
    @Transactional(readOnly = true)
    public Budget getBudgetById(Long id) {
        return budgetRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Budget not found: " + id
                        ));
    }

    // Update an existing budget
    public Budget updateBudget(Long id, Budget updatedBudget) {
        validateBudget(updatedBudget);

        Budget existingBudget = getBudgetById(id);
        String category = updatedBudget.getCategory().trim();

        boolean duplicateExists = budgetRepository
                .findByCategoryIgnoreCaseAndMonthAndYear(
                        category,
                        updatedBudget.getMonth(),
                        updatedBudget.getYear()
                )
                .filter(budget -> !budget.getId().equals(id))
                .isPresent();

        if (duplicateExists) {
            throw new IllegalArgumentException(
                    "A budget already exists for this category and month."
            );
        }

        existingBudget.setCategory(category);
        existingBudget.setAmount(updatedBudget.getAmount());
        existingBudget.setMonth(updatedBudget.getMonth());
        existingBudget.setYear(updatedBudget.getYear());

        return budgetRepository.save(existingBudget);
    }

    // Delete a budget
    public void deleteBudget(Long id) {
        Budget budget = getBudgetById(id);
        budgetRepository.delete(budget);
    }

    // Validate budget details
    private void validateBudget(Budget budget) {
        if (budget == null) {
            throw new IllegalArgumentException(
                    "Budget cannot be empty"
            );
        }

        if (budget.getCategory() == null ||
                budget.getCategory().isBlank()) {
            throw new IllegalArgumentException(
                    "Budget category is required"
            );
        }

        if (budget.getAmount() == null ||
                budget.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Budget amount must be greater than zero"
            );
        }

        validateMonthAndYear(budget.getMonth(), budget.getYear());
    }

    private void validateMonthAndYear(int month, int year) {
        if (month < 1 || month > 12) {
            throw new IllegalArgumentException(
                    "Month must be between 1 and 12"
            );
        }

        if (year < 2000 || year > 2100) {
            throw new IllegalArgumentException(
                    "Please enter a valid year"
            );
        }
    }
}
