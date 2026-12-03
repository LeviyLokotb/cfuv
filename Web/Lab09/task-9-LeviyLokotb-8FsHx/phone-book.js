'use strict';

/**
 * Телефонная книга
 * [
 *   {name: "", phone: "", email: ""},
 *   {name: "", phone: "", email: ""},
 *   ...
 * ]
 */
var phoneBook = [];

/**
 * Добавление записи в телефонную книгу
 * @param {String} phone
 * @param {String} name
 * @param {String} email
 */
exports.add = function (phone, name, email) {
    // Валидация
    if (!validateRecord(phone, name, email)) return false;
    if (phoneBook.some(r => r.phone == phone)) return false;

    // Формирование записи, email === undefined при пустом email
    let r = {name: name, phone: phone, email: email}
    if (!email) delete r.email

    phoneBook.push(r);
    return true;
};

/**
 * Обновление записи в телефонной книге
 * @param {String} phone
 * @param {String} name
 * @param {String} email
 */
exports.update = function (phone, name, email) {
    // Валидация
    if (!validateRecord(phone, name, email)) return false;

    // Поиск нужной записи
    const idx = phoneBook.findIndex(r => r.phone === phone);
    if (idx === -1) return false;

    // Формирование записи
    let r = {name: name, phone: phone, email: email};
    if (!email) delete r.email;

    phoneBook[idx] = r;
    return true;
};

/**
 * Удаление записей по запросу из телефонной книги
 * @param {String} query
 */
exports.findAndRemove = function (query) {
    const torm = filteredBook(query);
    const phones = torm.map(r => r.phone);

    phoneBook = phoneBook.filter(r => !phones.includes(r.phone));
    return torm.length;
};

/**
 * Поиск записей по запросу в телефонной книге
 * @param {String} query
 */
exports.find = function (query) {
    return formatBook(filteredBook(query));
};

const phoneReg = /^\d{10}$/;
function validatePhone(phone) {
    return typeof phone === 'string' 
            && phoneReg.test(phone);
}

function validateRecord(phone, name, email) {
    phone = phone || '';
    name = name || '';

    if (!name.trim()) return false;
    if (!validatePhone(phone)) return false;

    return true;
}

// Вывод телефона
function formatPhone(phone) {
    return `+7 (${phone.substring(0, 3)}) ` 
            + `${phone.substring(3, 6)}`
            + `-${phone.substring(6, 8)}`
            + `-${phone.substring(8)}`
}

// Общая функция отбора записей по запросу
function filteredBook(query) {
    if (query.trim() === '') return [];
    
    if (query === '*') return phoneBook.slice();
    
    // Отбираем записи, в которых хотя бы одно поле содержит запрос
    return phoneBook.filter(r => Object.values(r).some(f => f.includes(query)));
}

// Вывод нескольких записей
function formatBook(book) {
    if (book.length === 0) return [];
    return book
        .slice()
        .sort((ra, rb) => ra.name.localeCompare(rb.name))
        .map(r => `${r.name}, ${formatPhone(r.phone)}` 
            + (r.email ? `, ${r.email}` : '')
        )
}