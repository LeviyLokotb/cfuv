'use strict';

var assert = require('assert');
var getEmitter = require('./emitter');

describe('library-emitter', function () {
    var readers;
    var library;

    beforeEach(function () {
        readers = {
            Anna: { booksRead: 0, fines: 0 },
            Boris: { booksRead: 0, fines: 0 },
            Vera: { booksRead: 0, fines: 0 },
            Gleb: { booksRead: 0, fines: 0 }
        };

        library = getEmitter()
            .on('book:added', readers.Anna, function (book) {
                this.booksRead += 1;
            })
            .on('book:added', readers.Boris, function (book) {
                this.booksRead += 1;
                this.fines += 1;
            })
            .on('book:added', readers.Vera, function (book) {
                if (book.genre === 'sci-fi') {
                    this.booksRead += 1;
                }
            })
            .on('book:borrowed', readers.Anna, function (data) {
                this.booksRead += 1;
            })
            .on('book:borrowed', readers.Boris, function (data) {
                this.booksRead += 1;
                this.fines += 5;
            })
            .on('book:borrowed', readers.Vera, function (data) {
                this.booksRead += 1;
            })
            .on('book:borrowed', readers.Gleb, function (data) {
                this.booksRead += 1;
                this.fines += 2;
            })
            .on('book:returned', readers.Boris, function (book) {
                this.fines -= 3;
            })
            .on('book:returned', readers.Gleb, function (book) {
                this.fines -= 1;
            })
            .on('book:popular', readers.Anna, function (book) {
                this.fines -= 1;
                this.booksRead += 1;
            })
            .on('book:popular', readers.Boris, function (book) {
                this.fines -= 2;
                this.booksRead += 2;
            })
            .on('book:popular', readers.Vera, function (book) {
                this.booksRead += 1;
            })
            .on('book:popular', readers.Gleb, function (book) {
                this.fines -= 1;
                this.booksRead += 1;
            });
    });

    it('должен уведомить всех о добавлении книг', function () {
        library
            .emit('book:added', { id: 1, title: '1984', genre: 'sci-fi' })
            .emit('book:added', { id: 2, title: 'Мастер и Маргарита', genre: 'novel' })
            .emit('book:added', { id: 3, title: 'Дюна', genre: 'sci-fi' });

        assert.strictEqual(
            getState(readers),
            'Anna(3, 0); Boris(3, 3); Vera(2, 0); Gleb(0, 0)'
        );
    });

    it('должен уведомить о выдаче книг', function () {
        library
            .emit('book:borrowed', { book: { id: 1, title: '1984' }, readerName: 'Anna' })
            .emit('book:borrowed', { book: { id: 2, title: 'Мастер и Маргарита' }, readerName: 'Boris' });

        assert.strictEqual(
            getState(readers),
            'Anna(2, 0); Boris(2, 10); Vera(2, 0); Gleb(2, 4)'
        );
    });

    it('должен уведомить о возврате книги', function () {
        library
            .emit('book:borrowed', { book: { id: 1, title: '1984' }, readerName: 'Boris' })
            .emit('book:returned', { id: 1, title: '1984' });

        assert.strictEqual(
            getState(readers),
            'Anna(1, 0); Boris(1, 2); Vera(1, 0); Gleb(1, 1)'
        );
    });

    it('должен уведомить о популярной книге', function () {
        library.emit('book:popular', { id: 3, title: 'Дюна' });

        assert.strictEqual(
            getState(readers),
            'Anna(1, -1); Boris(2, -2); Vera(1, 0); Gleb(1, -1)'
        );
    });

    it('не должен доносить популярные книги до Веры после отписки', function () {
        library
            .off('book:popular', readers.Vera)
            .emit('book:popular', { id: 1, title: '1984' });

        assert.strictEqual(
            getState(readers),
            'Anna(1, -1); Boris(2, -2); Vera(0, 0); Gleb(1, -1)'
        );
    });

    it('не должен доносить выдачи до Бориса после отписки', function () {
        library
            .off('book:borrowed', readers.Boris)
            .emit('book:borrowed', { book: { id: 3, title: 'Дюна' }, readerName: 'Gleb' });

        assert.strictEqual(
            getState(readers),
            'Anna(1, 0); Boris(0, 0); Vera(1, 0); Gleb(1, 2)'
        );
    });

    function getState(readers) {
        return Object.keys(readers)
            .map(function (name) {
                return name + '(' + readers[name].booksRead + ', ' + readers[name].fines + ')';
            })
            .join('; ');
    }
});