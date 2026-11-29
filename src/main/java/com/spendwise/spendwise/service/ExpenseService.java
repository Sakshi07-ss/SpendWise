
package com.spendwise.spendwise.service;

import com.spendwise.spendwise.model.Expense;
import com.spendwise.spendwise.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import java.time.YearMonth;
import java.util.List;

@Service
@Transactional
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    // Add a new expense
    public Expense addExpense(Expense expense) {
        validateExpense(expense);
        return expenseRepository.save(expense);
    }

    // Get all expenses, newest first
    @Transactional(readOnly = true)
    public List<Expense> getAllExpenses() {
        return expenseRepository.findByOrderByExpenseDateDesc();
    }

    // Get expense by ID
    @Transactional(readOnly = true)
    public Expense getExpenseById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Expense not found: " + id));
    }

    // Update an existing expense
    public Expense updateExpense(Long id, Expense updatedExpense) {
        validateExpense(updatedExpense);

        Expense existingExpense = getExpenseById(id);

        existingExpense.setTitle(updatedExpense.getTitle());
        existingExpense.setAmount(updatedExpense.getAmount());
        existingExpense.setCategory(updatedExpense.getCategory());
        existingExpense.setExpenseDate(updatedExpense.getExpenseDate());
        existingExpense.setDescription(updatedExpense.getDescription());

        return expenseRepository.save(existingExpense);
    }

    // Delete an expense
    public void deleteExpense(Long id) {
        if (!expenseRepository.existsById(id)) {
            throw new IllegalArgumentException("Expense not found: " + id);
        }

        expenseRepository.deleteById(id);
    }

    // Get expenses for a particular month
    @Transactional(readOnly = true)
    public List<Expense> getMonthlyExpenses(int month, int year) {
        YearMonth yearMonth = YearMonth.of(year, month);

        return expenseRepository.findByExpenseDateBetween(
                yearMonth.atDay(1),
                yearMonth.atEndOfMonth()
        );
    }

    // Calculate total expenses for a particular month
    @Transactional(readOnly = true)
    public BigDecimal getMonthlyTotal(int month, int year) {
        YearMonth yearMonth = YearMonth.of(year, month);

        return expenseRepository.getTotalExpenses(
                yearMonth.atDay(1),
                yearMonth.atEndOfMonth()
        );
    }

    // Validate expense details
    private void validateExpense(Expense expense) {
        if (expense == null) {
            throw new IllegalArgumentException("Expense cannot be empty");
        }

        if (expense.getTitle() == null ||
                expense.getTitle().isBlank()) {
            throw new IllegalArgumentException("Expense title is required");
        }

        if (expense.getAmount() == null ||
                expense.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Expense amount must be greater than zero"
            );
        }

        if (expense.getCategory() == null ||
                expense.getCategory().isBlank()) {
            throw new IllegalArgumentException("Expense category is required");
        }

        if (expense.getExpenseDate() == null) {
            throw new IllegalArgumentException("Expense date is required");
        }
    }
}
