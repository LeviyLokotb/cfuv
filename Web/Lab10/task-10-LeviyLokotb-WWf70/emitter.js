'use strict';

/**
 * Функция getEmitter() возвращает объект-эмиттер событий.
 */
function getEmitter() {
    /**
    * {
    *   "event:some": {
    *     context: obj,
    *     handler: function
    *   },
    *   "event:other": {
    *     context: obj,
    *     handler: function
    *   },
    *   ...
    * }
    */
    let events = {};

    const parseEvent = (event) => {
        // Получаем имена всех обработчиков
        // book:add:fromlib -> [book, book:add, book:add:fromlib]
        const names = event.split(':');
        const result = [];
        for (let i=0; i<names.length; i++) {
            result.push(
                names.slice(0,i+1).join(':')
            );
        }
        return result;
    }
    return {
        // event -- строка с вложенными именами
        // context -- this внутри события
        // handler -- функция-обработчик
        // args -- аргументы функции (передаются объектом)

        // Подписка
        on: function (event, context, handler) {
            // Если такого события нет, создаём
            if (events[event] === undefined) {
                events[event] = [{
                    context: context,
                    handler: handler,
                }];
                return this;
            }
            // Если уже есть, добавляем обработчик
            events[event].push({context: context,handler:handler});
            return this;
        },

        // Отписка
        off: function (event, context, handler) {
            let names = [];
            for (let e in events){
                if (e.startsWith(event + ':') || e === event)
                    names.push(e);
            }
            // Удаляем все события
            for (let n of names){
                // Выбираем такие обработчики для каждого имени:
                // НЕ(контекст совпадает И функция совпадает).
                // Если параметр handler undefined, отключаем проверку функции:
                // выбираются такие, что НЕ(контекст совпадает И true).
                events[n] = events[n].filter(
                    h => !(h.context === context
                    && (h.handler === handler || handler === undefined))
                );
            }
            return this;
        },

        // Вызов
        emit: function (event, args) {
            let names = parseEvent(event);
            // Выполняем с верхушки
            while (names.length > 0) {
                const handlers = events[names.pop()] || [];
                for (let h of handlers){
                    h.handler.call(h.context, args);
                }
            }
            return this;
        }
    };
}

module.exports = getEmitter;