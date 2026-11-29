
package com.spendwise.spendwise.controller;

import com.spendwise.spendwise.model.Budget;
import com.spendwise.spendwise.service.BudgetService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@CrossOrigin
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    // Add budget
    @PostMapping
    public ResponseEntity<Budget> addBudget(
            @RequestBody Budget budget) {

        Budget savedBudget = budgetService.addBudget(budget);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(savedBudget);
    }

    // Get all budgets
    @GetMapping
    public ResponseEntity<List<Budget>> getAllBudgets() {
        return ResponseEntity.ok(
                budgetService.getAllBudgets()
        );
    }

    // Get budget by ID
    @GetMapping("/{id}")
    public ResponseEntity<Budget> getBudgetById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                budgetService.getBudgetById(id)
        );
    }

    // Get budgets for a particular month
    @GetMapping("/monthly")
    public ResponseEntity<List<Budget>> getMonthlyBudgets(
            @RequestParam int month,
            @RequestParam int year) {

        return ResponseEntity.ok(
                budgetService.getMonthlyBudgets(month, year)
        );
    }

    // Update budget
    @PutMapping("/{id}")
    public ResponseEntity<Budget> updateBudget(
            @PathVariable Long id,
            @RequestBody Budget budget) {

        return ResponseEntity.ok(
                budgetService.updateBudget(id, budget)
        );
    }

    // Delete budget
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
            @PathVariable Long id) {

        budgetService.deleteBudget(id);

        return ResponseEntity.noContent().build();
    }
}
