
package com.spendwise.spendwise.repository;

import com.spendwise.spendwise.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;


import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;


public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByOrderByExpenseDateDesc();

    List<Expense> findByCategoryIgnoreCase(String category);

    List<Expense> findByExpenseDateBetween(
        LocalDate startDate,
        LocalDate endDate
    );

    List<Expense> findByExpenseDateBetweenAndCategoryIgnoreCase(
        LocalDate startDate,
        LocalDate endDate,
        String category
    );

    @Query("""
        SELECT COALESCE(SUM(e.amount), 0)
        FROM Expense e
        WHERE e.expenseDate BETWEEN :startDate AND :endDate
    """)
    BigDecimal getTotalExpenses(
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );
}
