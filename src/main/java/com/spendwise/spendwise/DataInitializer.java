
package com.spendwise.spendwise;

import com.spendwise.spendwise.model.Category;
import com.spendwise.spendwise.repository.CategoryRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;

    public DataInitializer(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {

        List<String> defaultCategories = List.of(
            "Food",
            "Transport",
            "Shopping",
            "Education",
            "Entertainment",
            "Health",
            "Other"
        );

        for (String name : defaultCategories) {

            if (!categoryRepository.existsByNameIgnoreCase(name)) {

                Category category = new Category();
                category.setName(name);
                category.setDescription(
                    "Default " + name + " expenses"
                );

                categoryRepository.save(category);
            }
        }

        System.out.println("SpendWise default categories initialized!");
    }
}
