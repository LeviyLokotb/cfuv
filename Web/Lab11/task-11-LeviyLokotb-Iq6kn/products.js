'use strict';

var products = [
    { id: 1, title: 'Хлеб бородинский', price: 60 },
    { id: 2, title: 'Молоко 3,2%', price: 90 },
    { id: 3, title: 'Сыр «Российский»', price: 450 },
    { id: 4, title: 'Куриное яйцо, 10 шт.', price: 120 },
    { id: 5, title: 'Ноутбук Lenovo IdeaPad', price: 54990 },
    { id: 6, title: 'Наушники Sony WH-1000XM5', price: 29990 },
    { id: 7, title: 'Книга «JavaScript. Подробное руководство»', price: 1800 },
    { id: 8, title: 'Книга «CSS. Карманный справочник»', price: 900 },
    { id: 9, title: 'Кофе в зёрнах Lavazza', price: 750 },
    { id: 10, title: 'Чай зелёный Greenfield', price: 350 }
];

const catalog = document.getElementById('catalog-list');
const cardCatalogSample = document.querySelector('.catalog-card');
cardCatalogSample.remove();

// Функция отображения списка товаров
function renderCatalog(products) {
    // Подготавливаем список узлов
    let childs = [];
    for(let product of products) {
        // Клонируем карточку и заменяем информацию
        const card = cardCatalogSample.cloneNode(true);
        const title = card.getElementsByClassName('card-title')[0];
        title.replaceChildren();

        card.getElementsByClassName('card-article')[0].textContent = product.id;
        card.getElementsByClassName('card-price')[0].textContent   = product.price;

        // вешаем id на карточку для удобства
        card.setAttribute('productId', product.id);

        // Если поиск (search.js) внёс в объект своё свойство
        // добавляем выделение в заголовок
        if (product.highlight) {
            // hl содержит длину фрагмента и индексы совпадений
            const hl = product.highlight;

            // Часть заголовка от 0 до первого выделения
            title.append(
                product.title.substring(0, hl.idxs[0])
            );
            for (let i = 0; i < hl.idxs.length; i++){
                // Создаём <mark></mark> тег
                const marked = document.createElement('mark');
                // Вносим фрагмент заголовка по очередному индексу и длине из hl 
                marked.textContent = product.title.substring(
                    hl.idxs[i],hl.idxs[i]+hl.len
                );
                title.append(marked);

                // Если следующий индекс есть, добавляем текст до него (до начала следующего выделения)
                // Иначе до конца заголовка
                const endi = (i+1<hl.idxs.length) ? hl.idxs[i+1] : product.title.length;
                const tail = product.title.substring(hl.idxs[i]+hl.len, endi)
                title.append(tail);
            }
        // Иначе просто вставляем заголовок
        }else{
            title.textContent = product.title;
        }

        // Кнопка
        const button = card.getElementsByClassName('card-button')[0];
        if (cartProducts.some(p => p.id === product.id)) {
            button.textContent = 'Добавлен';
            button.disabled = true;
        }else{
            button.disabled = false;
        }

        childs.push(card);
    }
    catalog.replaceChildren(...childs);
}
// Вызываем для всего списка при загрузке
renderCatalog(products);


// Событие клика в области каталога
catalog.addEventListener('click', event => {
    // Отслеживаем клик по кнопке
    const button = event.target.closest('.card-button');
    if (!button) return;
    // button.textContent = 'Clicked';
    button.textContent = 'Добавлен';
    button.disabled = true;
    
    const id = Number(button.closest('.catalog-card').getAttribute('productId'));
    
    const product = products.find(p => p.id === id);
    cartAddProduct(product);
    renderCatalogFiltered();
});