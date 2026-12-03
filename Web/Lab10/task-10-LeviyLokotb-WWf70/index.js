
'use strict';

var getEmitter = require('./emitter');


function createLibrary(initialBooks) {
    var books = initialBooks ? initialBooks.slice() : [];
    var nextId = books.length > 0
        ? Math.max.apply(null, books.map(function (b) { return b.id; })) + 1
        : 1;

    var emitter = getEmitter();

    var library = {

        on: function (event, context, handler) {
            emitter.on(event, context, handler);
            return this;
        },

        off: function (event, context, handler) {
            emitter.off(event, context, handler);
            return this;
        },

        emit: function (event) {
            var args = Array.prototype.slice.call(arguments, 1);
            emitter.emit.apply(emitter, [event].concat(args));
            return this;
        },

        addBook: function (title, author, genre) {
            var book = {
                id: nextId++,
                title: title,
                author: author,
                genre: genre,
                available: true
            };
            books.push(book);
            emitter.emit('book:added', book);
            return book;
        },

        borrowBook: function (id, readerName) {
            var book = books.find(function (b) { return b.id === id; });
            if (!book) {
                throw new Error('Книга с id=' + id + ' не найдена');
            }
            if (!book.available) {
                throw new Error('Книга «' + book.title + '» уже выдана');
            }
            book.available = false;
            book.readerName = readerName;
            emitter.emit('book:borrowed', { book: book, readerName: readerName });
            return book;
        },

        returnBook: function (id) {
            var book = books.find(function (b) { return b.id === id; });
            if (!book) {
                throw new Error('Книга с id=' + id + ' не найдена');
            }
            if (book.available) {
                throw new Error('Книга «' + book.title + '» уже доступна');
            }
            book.available = true;
            delete book.readerName;
            emitter.emit('book:returned', book);
            return book;
        },

        findBooks: function (predicate) {
            return books.filter(predicate);
        },

        getStats: function () {
            var total = books.length;
            var available = books.filter(function (b) { return b.available; }).length;
            return { total: total, available: available, borrowed: total - available };
        }
    };

    return library;
}

module.exports = createLibrary;