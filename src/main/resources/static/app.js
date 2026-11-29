"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;

    const API = {
        expenses: "/api/expenses",
        categories: "/api/categories",
        budgets: "/api/budgets"
    };

    const currency = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

    const $ = (id) => document.getElementById(id);

    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    function money(value) {
        return currency.format(Number(value || 0));
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function showMessage(id, message, type = "") {
        const element = $(id);
        if (!element) return;

        element.textContent = message;
        element.className = `message ${type}`;
    }

    async function request(url, options = {}) {
        const config = {
            ...options,
            headers: {
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...(options.headers || {})
            }
        };

        let response;

        try {
            response = await fetch(url, config);
        } catch {
            throw new Error("Cannot connect to the server. Make sure SpendWise is running.");
        }

        if (!response.ok) {
            let message = `Request failed (${response.status})`;

            try {
                const errorData = await response.json();
                message = errorData.message ||
                    errorData.detail ||
                    errorData.error ||
                    message;
            } catch {
                // Keep the default error message.
            }

            throw new Error(message);
        }

        if (response.status === 204) return null;

        const text = await response.text();
        return text ? JSON.parse(text) : null;
    }

    function monthStart() {
        return `${currentYear}-${String(currentMonth).padStart(2, "0")}-01`;
    }

    function isCurrentMonth(dateString) {
        if (!dateString) return false;

        const date = new Date(`${dateString}T00:00:00`);

        return date.getMonth() + 1 === currentMonth &&
               date.getFullYear() === currentYear;
    }

    function formatDate(dateString) {
        if (!dateString) return "—";

        const date = new Date(`${dateString}T00:00:00`);

        if (Number.isNaN(date.getTime())) return dateString;

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    }

    function expenseTotal(expenses) {
        return expenses.reduce(
            (total, expense) => total + Number(expense.amount || 0),
            0
        );
    }

    function setDefaultDates() {
        const dateInput = $("expenseDate");

        if (dateInput && !dateInput.value) {
            dateInput.value = today.toISOString().slice(0, 10);
        }

        const monthInput = $("budgetMonth");
        const yearInput = $("budgetYear");

        if (monthInput && !monthInput.value) {
            monthInput.value = String(currentMonth);
        }

        if (yearInput && !yearInput.value) {
            yearInput.value = String(currentYear);
        }

        const viewMonth = $("budgetViewMonth");
        const viewYear = $("budgetViewYear");

        if (viewMonth && !viewMonth.value) {
            viewMonth.value = String(currentMonth);
        }

        if (viewYear && !viewYear.value) {
            viewYear.value = String(currentYear);
        }
    }

    async function getExpenses() {
        const data = await request(API.expenses);
        return Array.isArray(data) ? data : [];
    }

    async function getCategories() {
        const data = await request(API.categories);
        return Array.isArray(data) ? data : [];
    }

    async function getBudgets(month, year) {
        const data = await request(
            `${API.budgets}/monthly?month=${month}&year=${year}`
        );

        return Array.isArray(data) ? data : [];
    }

    function populateCategorySelect(select, categories, includeAll = false) {
        if (!select) return;

        const previousValue = select.value;
        const defaultOptions = includeAll
            ? '<option value="">All categories</option>'
            : '<option value="">Select category</option>';

        const categoryOptions = categories.map(category => {
            const name = typeof category === "string"
                ? category
                : category.name;

            return `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`;
        }).join("");

        select.innerHTML = defaultOptions + categoryOptions;

        if (previousValue) {
            select.value = previousValue;
        }
    }

    // --------------------------------------------------
    // DASHBOARD
    // --------------------------------------------------

    async function initDashboard() {
        const form = $("expenseForm");

        async function refreshDashboard() {
            const expenses = await getExpenses();

            const monthlyExpenses = expenses.filter(expense =>
                isCurrentMonth(expense.expenseDate)
            );

            if ($("totalExpenses")) {
                $("totalExpenses").textContent = money(expenseTotal(expenses));
            }

            if ($("monthlyExpenses")) {
                $("monthlyExpenses").textContent = money(
                    expenseTotal(monthlyExpenses)
                );
            }

            if ($("transactionCount")) {
                $("transactionCount").textContent = expenses.length;
            }

            renderRecentTransactions(expenses);
        }

        function renderRecentTransactions(expenses) {
            const container = $("recentTransactions");
            if (!container) return;

            const recent = [...expenses]
                .sort((a, b) =>
                    String(b.expenseDate || "").localeCompare(
                        String(a.expenseDate || "")
                    )
                )
                .slice(0, 5);

            if (recent.length === 0) {
                container.innerHTML =
                    '<div class="empty-state">No transactions yet. Add your first expense!</div>';
                return;
            }

            container.innerHTML = `
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Expense</th>
                                <th>Category</th>
                                <th>Date</th>
                                <th>Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${recent.map(expense => `
                                <tr>
                                    <td>${escapeHTML(expense.title)}</td>
                                    <td>
                                        <span class="category-tag">
                                            ${escapeHTML(expense.category)}
                                        </span>
                                    </td>
                                    <td>${formatDate(expense.expenseDate)}</td>
                                    <td class="amount">${money(expense.amount)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `;
        }

        try {
            const categories = await getCategories();
            populateCategorySelect($("category"), categories);
        } catch (error) {
            console.error("Could not load categories:", error);
        }

        try {
            await refreshDashboard();
        } catch (error) {
            showMessage("formMessage", error.message, "error");
        }

        if (form) {
            form.addEventListener("submit", async event => {
                event.preventDefault();

                const expense = {
                    title: $("title")?.value.trim(),
                    amount: Number($("amount")?.value),
                    category: $("category")?.value,
                    expenseDate: $("expenseDate")?.value,
                    description: $("description")?.value.trim() || ""
                };

                if (!expense.title || !expense.category ||
                    !expense.expenseDate || expense.amount <= 0) {
                    showMessage(
                        "formMessage",
                        "Please enter a title, valid amount, category and date.",
                        "error"
                    );
                    return;
                }

                const submitButton = form.querySelector('[type="submit"]');
                if (submitButton) submitButton.disabled = true;

                try {
                    await request(API.expenses, {
                        method: "POST",
                        body: JSON.stringify(expense)
                    });

                    form.reset();
                    setDefaultDates();

                    showMessage(
                        "formMessage",
                        "Expense added successfully!",
                        "success"
                    );

                    await refreshDashboard();
                } catch (error) {
                    showMessage("formMessage", error.message, "error");
                } finally {
                    if (submitButton) submitButton.disabled = false;
                }
            });
        }
    }

    // --------------------------------------------------
    // TRANSACTIONS
    // --------------------------------------------------

    async function initTransactions() {
        let allExpenses = [];

        const search = $("transactionSearch");
        const filter = $("transactionFilter");

        async function refreshTransactions() {
            allExpenses = await getExpenses();

            const categories = await getCategories();
            populateCategorySelect(filter, categories, true);

            renderTransactions();
        }

        function renderTransactions() {
            const tbody = $("transactionsTableBody");
            if (!tbody) return;

            const searchText = (search?.value || "").toLowerCase();
            const selectedCategory = filter?.value || "";

            const filtered = allExpenses.filter(expense => {
                const matchesSearch =
                    String(expense.title || "").toLowerCase().includes(searchText) ||
                    String(expense.category || "").toLowerCase().includes(searchText) ||
                    String(expense.description || "").toLowerCase().includes(searchText);

                const matchesCategory =
                    !selectedCategory ||
                    expense.category === selectedCategory;

                return matchesSearch && matchesCategory;
            });

            const sorted = [...filtered].sort((a, b) =>
                String(b.expenseDate || "").localeCompare(
                    String(a.expenseDate || "")
                )
            );

            tbody.innerHTML = sorted.length
                ? sorted.map(expense => `
                    <tr>
                        <td>${escapeHTML(expense.title)}</td>
                        <td>
                            <span class="category-tag">
                                ${escapeHTML(expense.category)}
                            </span>
                        </td>
                        <td>${formatDate(expense.expenseDate)}</td>
                        <td class="amount">${money(expense.amount)}</td>
                        <td>
                            <button class="action-btn edit-expense"
                                data-id="${expense.id}">Edit</button>
                            <button class="action-btn delete delete-expense"
                                data-id="${expense.id}">Delete</button>
                        </td>
                    </tr>
                `).join("")
                : `<tr><td colspan="5" class="empty-state">No transactions found.</td></tr>`;

            if ($("recordCount")) {
                $("recordCount").textContent =
                    `${filtered.length} transaction(s)`;
            }

            if ($("transactionTotal")) {
                $("transactionTotal").textContent =
                    money(expenseTotal(filtered));
            }

            if ($("transactionCount")) {
                $("transactionCount").textContent = filtered.length;
            }

            if ($("transactionMonthly")) {
                const monthly = filtered.filter(expense =>
                    isCurrentMonth(expense.expenseDate)
                );

                $("transactionMonthly").textContent =
                    money(expenseTotal(monthly));
            }
        }

        function openEditModal(expense) {
            if (!expense) return;

            $("editExpenseId").value = expense.id;
            $("editTitle").value = expense.title || "";
            $("editAmount").value = expense.amount || "";
            $("editCategory").value = expense.category || "";
            $("editExpenseDate").value = expense.expenseDate || "";
            $("editDescription").value = expense.description || "";

            $("editExpenseModal")?.classList.add("show");
        }

        function closeEditModal() {
            $("editExpenseModal")?.classList.remove("show");
        }

        search?.addEventListener("input", renderTransactions);
        filter?.addEventListener("change", renderTransactions);

        $("closeEditModal")?.addEventListener("click", closeEditModal);

        $("editExpenseModal")?.addEventListener("click", event => {
            if (event.target.id === "editExpenseModal") {
                closeEditModal();
            }
        });

        $("transactionsTableBody")?.addEventListener("click", async event => {
            const editButton = event.target.closest(".edit-expense");
            const deleteButton = event.target.closest(".delete-expense");

            if (editButton) {
                const expense = allExpenses.find(item =>
                    String(item.id) === editButton.dataset.id
                );

                openEditModal(expense);
            }

            if (deleteButton) {
                const id = deleteButton.dataset.id;

                if (!confirm("Are you sure you want to delete this expense?")) {
                    return;
                }

                try {
                    await request(`${API.expenses}/${id}`, {
                        method: "DELETE"
                    });

                    showMessage(
                        "transactionMessage",
                        "Expense deleted successfully.",
                        "success"
                    );

                    await refreshTransactions();
                } catch (error) {
                    showMessage("transactionMessage", error.message, "error");
                }
            }
        });

        $("editExpenseForm")?.addEventListener("submit", async event => {
            event.preventDefault();

            const id = $("editExpenseId").value;

            const updatedExpense = {
                title: $("editTitle").value.trim(),
                amount: Number($("editAmount").value),
                category: $("editCategory").value,
                expenseDate: $("editExpenseDate").value,
                description: $("editDescription").value.trim()
            };

            if (!updatedExpense.title || updatedExpense.amount <= 0 ||
                !updatedExpense.category || !updatedExpense.expenseDate) {
                showMessage(
                    "editMessage",
                    "Please fill in all required fields correctly.",
                    "error"
                );
                return;
            }

            try {
                await request(`${API.expenses}/${id}`, {
                    method: "PUT",
                    body: JSON.stringify(updatedExpense)
                });

                closeEditModal();

                showMessage(
                    "transactionMessage",
                    "Expense updated successfully.",
                    "success"
                );

                await refreshTransactions();
            } catch (error) {
                showMessage("editMessage", error.message, "error");
            }
        });

        try {
            const categories = await getCategories();
            populateCategorySelect($("editCategory"), categories);
            await refreshTransactions();
        } catch (error) {
            showMessage("transactionMessage", error.message, "error");
        }
    }

    // --------------------------------------------------
    // CATEGORIES
    // --------------------------------------------------

    async function initCategories() {
        let categories = [];

        async function refreshCategories() {
            categories = await getCategories();
            renderCategories();
            populateCategorySelect($("budgetCategory"), categories);
        }

        function renderCategories() {
            const container = $("categoryList");
            if (!container) return;

            if ($("categoryCount")) {
                $("categoryCount").textContent = categories.length;
            }

            if (categories.length === 0) {
                container.innerHTML =
                    '<div class="empty-state">No categories created yet.</div>';
                return;
            }

            container.innerHTML = `
                <div class="category-grid">
                    ${categories.map(category => `
                        <div class="category-item">
                            <h3>${escapeHTML(category.name)}</h3>
                            <p>${escapeHTML(category.description || "No description")}</p>
                            <div class="category-actions">
                                <button class="action-btn edit-category"
                                    data-id="${category.id}">Edit</button>
                                <button class="action-btn delete delete-category"
                                    data-id="${category.id}">Delete</button>
                            </div>
                        </div>
                    `).join("")}
                </div>
            `;
        }

        $("categoryForm")?.addEventListener("submit", async event => {
            event.preventDefault();

            const category = {
                name: $("categoryName").value.trim(),
                description: $("categoryDescription").value.trim()
            };

            if (!category.name) {
                showMessage(
                    "categoryMessage",
                    "Please enter a category name.",
                    "error"
                );
                return;
            }

            try {
                await request(API.categories, {
                    method: "POST",
                    body: JSON.stringify(category)
                });

                $("categoryForm").reset();

                showMessage(
                    "categoryMessage",
                    "Category created successfully!",
                    "success"
                );

                await refreshCategories();
            } catch (error) {
                showMessage("categoryMessage", error.message, "error");
            }
        });

        $("categoryList")?.addEventListener("click", async event => {
            const editButton = event.target.closest(".edit-category");
            const deleteButton = event.target.closest(".delete-category");

            if (editButton) {
                const category = categories.find(item =>
                    String(item.id) === editButton.dataset.id
                );

                if (!category) return;

                const newName = prompt("Enter the new category name:", category.name);
                if (newName === null) return;

                const name = newName.trim();

                if (!name) {
                    showMessage(
                        "categoryListMessage",
                        "Category name cannot be empty.",
                        "error"
                    );
                    return;
                }

                const newDescription = prompt(
                    "Enter the category description:",
                    category.description || ""
                );

                if (newDescription === null) return;

                try {
                    await request(`${API.categories}/${category.id}`, {
                        method: "PUT",
                        body: JSON.stringify({
                            name,
                            description: newDescription.trim()
                        })
                    });

                    showMessage(
                        "categoryListMessage",
                        "Category updated successfully.",
                        "success"
                    );

                    await refreshCategories();
                } catch (error) {
                    showMessage("categoryListMessage", error.message, "error");
                }
            }

            if (deleteButton) {
                const id = deleteButton.dataset.id;

                if (!confirm("Delete this category?")) return;

                try {
                    await request(`${API.categories}/${id}`, {
                        method: "DELETE"
                    });

                    showMessage(
                        "categoryListMessage",
                        "Category deleted successfully.",
                        "success"
                    );

                    await refreshCategories();
                } catch (error) {
                    showMessage("categoryListMessage", error.message, "error");
                }
            }
        });

        try {
            await refreshCategories();
        } catch (error) {
            showMessage("categoryListMessage", error.message, "error");
        }
    }

    // --------------------------------------------------
    // BUDGETS
    // --------------------------------------------------

    async function initBudgets() {
        let budgets = [];
        let expenses = [];

        async function refreshBudgets() {
            const month = Number($("budgetViewMonth")?.value || currentMonth);
            const year = Number($("budgetViewYear")?.value || currentYear);

            const results = await Promise.all([
                getBudgets(month, year),
                getExpenses()
            ]);

            budgets = results[0];
            expenses = results[1].filter(expense => {
                if (!expense.expenseDate) return false;

                const date = new Date(`${expense.expenseDate}T00:00:00`);

                return date.getMonth() + 1 === month &&
                       date.getFullYear() === year;
            });

            renderBudgets();
        }

        function renderBudgets() {
            const container = $("budgetList");
            if (!container) return;

            const totalBudgetAmount = budgets.reduce(
                (sum, budget) => sum + Number(budget.amount || 0),
                0
            );

            const totalSpent = expenseTotal(expenses);
            const remaining = totalBudgetAmount - totalSpent;

            if ($("totalBudget")) {
                $("totalBudget").textContent = money(totalBudgetAmount);
            }

            if ($("budgetSpent")) {
                $("budgetSpent").textContent = money(totalSpent);
            }

            if ($("budgetRemaining")) {
                $("budgetRemaining").textContent = money(remaining);
            }

            if (budgets.length === 0) {
                container.innerHTML =
                    '<div class="empty-state">No budgets set for this month.</div>';
                return;
            }

            container.innerHTML = `
                <div class="budget-grid">
                    ${budgets.map(budget => {
                        const spent = expenses
                            .filter(expense =>
                                String(expense.category).toLowerCase() ===
                                String(budget.category).toLowerCase()
                            )
                            .reduce((sum, expense) =>
                                sum + Number(expense.amount || 0), 0
                            );

                        const limit = Number(budget.amount || 0);
                        const percentage = limit > 0
                            ? Math.min((spent / limit) * 100, 100)
                            : 0;

                        const overBudget = spent > limit;

                        return `
                            <div class="budget-item">
                                <h3>${escapeHTML(budget.category)}</h3>
                                <div class="budget-meta">
                                    <span>Spent: ${money(spent)}</span>
                                    <span>Limit: ${money(limit)}</span>
                                </div>
                                <div class="progress-track">
                                    <div class="progress-fill ${overBudget ? "over-budget" : ""}"
                                        style="width: ${percentage}%"></div>
                                </div>
                                <div class="budget-meta">
                                    <span>${Math.round(percentage)}% used</span>
                                    <span>${overBudget ? "Over budget" : money(limit - spent) + " left"}</span>
                                </div>
                                <div class="budget-actions">
                                    <button class="action-btn edit-budget"
                                        data-id="${budget.id}">Edit</button>
                                    <button class="action-btn delete delete-budget"
                                        data-id="${budget.id}">Delete</button>
                                </div>
                            </div>
                        `;
                    }).join("")}
                </div>
            `;
        }

        $("budgetForm")?.addEventListener("submit", async event => {
            event.preventDefault();

            const budget = {
                category: $("budgetCategory").value,
                amount: Number($("budgetAmount").value),
                month: Number($("budgetMonth").value),
                year: Number($("budgetYear").value)
            };

            if (!budget.category || budget.amount <= 0 ||
                budget.month < 1 || budget.month > 12 ||
                budget.year < 2000 || budget.year > 2100) {
                showMessage(
                    "budgetMessage",
                    "Enter a valid category, amount, month and year.",
                    "error"
                );
                return;
            }

            try {
                await request(API.budgets, {
                    method: "POST",
                    body: JSON.stringify(budget)
                });

                $("budgetForm").reset();
                setDefaultDates();

                showMessage(
                    "budgetMessage",
                    "Budget created successfully!",
                    "success"
                );

                await refreshBudgets();
            } catch (error) {
                showMessage("budgetMessage", error.message, "error");
            }
        });

        $("budgetList")?.addEventListener("click", async event => {
            const editButton = event.target.closest(".edit-budget");
            const deleteButton = event.target.closest(".delete-budget");

            if (editButton) {
                const budget = budgets.find(item =>
                    String(item.id) === editButton.dataset.id
                );

                if (!budget) return;

                const newAmount = prompt(
                    "Enter the new budget amount:",
                    budget.amount
                );

                if (newAmount === null) return;

                const amount = Number(newAmount);

                if (!Number.isFinite(amount) || amount <= 0) {
                    showMessage(
                        "budgetListMessage",
                        "Please enter a valid positive amount.",
                        "error"
                    );
                    return;
                }

                try {
                    await request(`${API.budgets}/${budget.id}`, {
                        method: "PUT",
                        body: JSON.stringify({
                            category: budget.category,
                            amount,
                            month: budget.month,
                            year: budget.year
                        })
                    });

                    showMessage(
                        "budgetListMessage",
                        "Budget updated successfully.",
                        "success"
                    );

                    await refreshBudgets();
                } catch (error) {
                    showMessage("budgetListMessage", error.message, "error");
                }
            }

            if (deleteButton) {
                const id = deleteButton.dataset.id;

                if (!confirm("Delete this budget?")) return;

                try {
                    await request(`${API.budgets}/${id}`, {
                        method: "DELETE"
                    });

                    showMessage(
                        "budgetListMessage",
                        "Budget deleted successfully.",
                        "success"
                    );

                    await refreshBudgets();
                } catch (error) {
                    showMessage("budgetListMessage", error.message, "error");
                }
            }
        });

        $("budgetViewMonth")?.addEventListener("change", async () => {
            try {
                await refreshBudgets();
            } catch (error) {
                showMessage("budgetListMessage", error.message, "error");
            }
        });

        $("budgetViewYear")?.addEventListener("change", async () => {
            try {
                await refreshBudgets();
            } catch (error) {
                showMessage("budgetListMessage", error.message, "error");
            }
        });

        try {
            const categories = await getCategories();
            populateCategorySelect($("budgetCategory"), categories);
            await refreshBudgets();
        } catch (error) {
            showMessage("budgetListMessage", error.message, "error");
        }
    }

    // --------------------------------------------------
    // INITIALIZE CURRENT PAGE
    // --------------------------------------------------

    setDefaultDates();

    if (page === "dashboard") {
        initDashboard();
    } else if (page === "transactions") {
        initTransactions();
    } else if (page === "categories") {
        initCategories();
    } else if (page === "budget") {
        initBudgets();
    }
});