'use strict';

var cartProducts = [];

const cart = document.getElementById('cart-list');
const cardCartSample = document.querySelector('.cart-card');
cardCartSample.remove();
const cartTotalSum = document.getElementById('cart-total');

function renderCart(){
    let childs = [];
    let summ = 0
    for(let product of cartProducts) {
        const card = cardCartSample.cloneNode(true);
        card.getElementsByClassName('card-title')[0].textContent = product.title;
        card.getElementsByClassName('card-article')[0].textContent = product.id;
        card.getElementsByClassName('card-price')[0].textContent   = product.price;
        card.getElementsByClassName('card-quantity')[0].textContent   = product.quantity;

        // вешаем id на карточку для удобства
        card.setAttribute('productId', product.id);

        childs.push(card);

        // считаем сумму
        summ += product.price * product.quantity;
    }
    cart.replaceChildren(...childs);
    cartTotalSum.textContent = summ.toString();
}

// Добавляет продукт в корзину либо увеличивает его количество
function cartAddProduct(product) {
    const idx = cartProducts.findIndex(p => p.id === product.id);
    if (idx === -1) {
        cartProducts.push({ ...product, quantity: 1 });
        logToHistory(`Добавлен товар: ${product.title}`);
    }else{
        cartProducts[idx].quantity += 1;
        logToHistory(
            `Увеличено количество товара: ${product.title}`
            + ` (${cartProducts[idx].quantity-1} -> ${cartProducts[idx].quantity})`
        );
    }

    renderCart();
}

// Уменьшает количество единиц товара, удаляет при 0
function cartReduceQuanity(productId, options) {
    const idx = cartProducts.findIndex(p => p.id === productId);
    if (idx === -1) return;
    
    const quanityPrev = cartProducts[idx].quantity;
    cartProducts[idx].quantity -= options?.clearAll? quanityPrev : 1;
    
    logToHistory(
        `Уменьшено количество товара: ${cartProducts[idx].title}`
        + ` (${quanityPrev} -> ${cartProducts[idx].quantity})`
    );

    if (cartProducts[idx].quantity == 0) {
        logToHistory(`Товар удалён: ${cartProducts[idx].title}`);
    }

    cartProducts = cartProducts.filter(p => p.quantity !== 0);

    renderCart();
    // renderCatalog(products);
    renderCatalogFiltered();
}

// Событие клика в области корзины
cart.addEventListener('click', event => {
    // Отслеживаем клик по кнопке
    // Так как кнопки не вложены, это сработает
    const inc = event.target.closest('.card-button.increase');
    if (inc) {
        const id = Number(inc.closest('.cart-card').getAttribute('productId'));
        const product = cartProducts.find(p => p.id === id);
        cartAddProduct(product);
        return;
    }

    const dec = event.target.closest('.card-button.decrease');
    if (dec) {
        const id = Number(dec.closest('.cart-card').getAttribute('productId'));
        cartReduceQuanity(id);
        return;
    }

    const clr = event.target.closest('.card-button.clear');
    if (clr) {
        const id = Number(clr.closest('.cart-card').getAttribute('productId'));
        cartReduceQuanity(id, { clearAll: true });
        return;
    }
});

const cartClr = document.getElementById('cart-clear');
cartClr.addEventListener('click', _ => {
    const prevLen = cartProducts.length;
    cartProducts = [];
    renderCart();
    // renderCatalog(products);
    renderCatalogFiltered();
    logToHistory(`Корзина очищена. Карточек удалено: ${prevLen}`);
});