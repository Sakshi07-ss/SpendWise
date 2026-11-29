
package com.spendwise.spendwise.repository;

import com.spendwise.spendwise.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
import java.util.Optional;


public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findByMonthAndYear(int month, int year);

    Optional<Budget> findByCategoryIgnoreCaseAndMonthAndYear(
        String category,
        int month,
        int year
    );
}
