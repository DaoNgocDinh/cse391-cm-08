import { categories, products } from "./data.js";

import {
    lineTotal,
    inventoryValue,
    stockLevel,
    findProductBySku,
    countByCategory
} from "./helpers.js";

function renderStats() {
    const el = document.querySelector("#stats");
    if (!el) return;
    const total = inventoryValue(products);
    el.textContent =
        `So san pham = ${products.length}\nTong gia tri kho = ${total}`;
}

renderStats();
renderSubscribers();

const rows = categories.forEach((cat) => {
    const subset = products.filter((p) => p.category_id === cat.id);
    console.log(cat.name, subset.length, inventoryValue(subset));
});

console.table(rows)

function attachStockBadges() {
    document.querySelectorAll(".cm-card").forEach((card) => {
        const p = findProductBySku(products, card.dataset.sku);
        if (!p) return;
        const badge = document.createElement("p");
        badge.className = "cm-stock";
        badge.textContent = stockLevel(p.qty);
        card.appendChild(badge);
    });
}

attachStockBadges();

products.forEach((p) => {
    const card = document.querySelector(`.cm-card[data-sku="${p.sku}"]`);
    const badge = card?.querySelector(".cm-stock")?.textContent;
    console.log(p.sku, badge, badge === stockLevel(p.qty) ? "OK" : "FAIL");
});

console.log(inventoryValue(products));
console.log(stockLevel(10));
console.log(stockLevel(3));
console.log(stockLevel(1));

function categoryName(id) {
    const c = categories.find((c) => c.id === id);
    return c ? c.name : "?";
}

function render(list) {
    const grid = document.querySelector('[data-testid="cm-product-table"]');
    grid.innerHTML = "";

    for (const p of list) {
        const card = document.createElement("article");
        card.className = "cm-card";
        card.dataset.testid = "cm-product-row";
        card.dataset.sku = p.sku;

        const h3 = document.createElement("h3");
        h3.textContent = p.name;

        const cat = document.createElement("p");
        cat.className = "cm-card-cat";
        cat.textContent = categoryName(p.category_id);

        const price = document.createElement("p");
        price.className = "cm-card-price";
        price.textContent = String(p.price);

        const stock = document.createElement("p");
        stock.className = "cm-stock";
        stock.textContent = stockLevel(p.qty);

        card.append(h3, cat, price, stock);
        grid.appendChild(card);
    }
    const countEl = document.querySelector('[data-testid="cm-visible-count"]');
    if (countEl) {
        countEl.textContent = `Hien thi: ${list.length} san pham`;
    }
}

render(products);

let currentList = products;
const select = document.querySelector('[data-testid="cm-filter-category"]');

const form = document.querySelector('[data-testid="cm-subscribe-form"]');
const msgEl = document.querySelector("#form-msg");

form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();

    const errors = [];
    if (name.length < 2) errors.push("Ten toi thieu 2 ky tu");
    if (!/^\S+@\S+\.\S+$/.test(email)) errors.push("Email khong hop le");

    if (errors.length > 0) {
        msgEl.textContent = errors.join(". ");
        msgEl.className = "cm-error";
        return;
    }

    const subs = JSON.parse(localStorage.getItem("cm_subscribers") ?? "[]");
    subs.push({ name, email, category_id: Number(form.elements.category_id.value) });
    localStorage.setItem("cm_subscribers", JSON.stringify(subs));

    renderSubscribers();

    msgEl.textContent = "Dang ky thanh cong";
    msgEl.className = "cm-success";
    form.reset();
});

document.querySelector("#sort-price").addEventListener("click", () => {
    const sorted = [...currentList].sort((a, b) => a.price - b.price);
    render(sorted);
});

const grid = document.querySelector('[data-testid="cm-product-table"]');

grid.addEventListener("click", (e) => {
    const card = e.target.closest(".cm-card");
    if (!card) return;
    console.log("Ban vua bam card:", card.dataset.sku);
});

const addForm = document.querySelector('[data-testid="cm-product-form"]');
const formMsg = document.querySelector("#product-form-msg");

addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = addForm.elements;

    const item = {
        sku: f.sku.value.trim(),
        name: f.name.value.trim(),
        category_id: Number(f.category_id.value),
        price: Number(f.price.value),
        qty: Number(f.qty.value || 0),
    };

    const errors = [];
    if (!item.sku || !item.name || !f.category_id.value)
        errors.push("Thieu thong tin bat buoc");
    if (item.price <= 0) errors.push("Gia phai lon hon 0");
    if (products.some((p) => p.sku === item.sku)) errors.push("SKU da ton tai");

    if (errors.length > 0) {
        formMsg.textContent = errors.join(". ");
        formMsg.className = "cm-error";
        return;
    }

    products.push(item);
    render(products);
    renderStats();
    renderSubscribers();
    addForm.reset();
});

function renderSubscribers() {
    const list = document.querySelector('[data-testid="cm-subscriber-list"]');
    if (!list) return;

    const subs =
        JSON.parse(localStorage.getItem("cm_subscribers")) || [];

    list.innerHTML = "";

    subs.forEach((sub) => {
        const li = document.createElement("li");
        li.textContent = `${sub.name} — ${sub.email}`;
        list.appendChild(li);
    });
}

const loginForm = document.querySelector('[data-testid="cm-login-form"]');
const loginMsg = document.querySelector("#login-msg");

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = loginForm.elements.username.value.trim();
    const pass = loginForm.elements.password.value;

    if (user === "admin" && pass === "CampusMart@01") {
        localStorage.setItem("cm_auth", "true");
        loginMsg.textContent = "Dang nhap thanh cong";
        loginMsg.className = "cm-success";
    } else {
        loginMsg.textContent = "Sai tai khoan hoac mat khau";
        loginMsg.className = "cm-error";
    }
});