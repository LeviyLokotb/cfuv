'use strict';

class Items {
    constructor() {
        this._items = [];
    }
    get length() {
        return this._items.length;
    }
    empty() {
        this._items = [];
    }
}

class Collection extends Items {
    get isEmpty() { return this.length === 0; }

    get first()  { return this._items[0]; }
    set first(v) { this._items[0] = v;    }

    get last()  { return this._items[this.length-1]; }
    set last(v) { this._items[this.length-1] = v;    }
    
    pickFirst() { return this._items.shift(); }
    pickLast()  { return this._items.pop();   }
    
    insertFirst(item) { this._items.unshift(item);     }
    insertLast(item)  { this._items.push(item); }
}

class Queue extends Items {
    // Извлечение должно быть быстрее вставки, если уж выбирать
    enqueue(item) { this._items.unshift(item); }
    dequeue()     { return this._items.pop();  }
}

class FixedArray extends Items {
    constructor(size) {
        super();
        this._items = new Array(size);
        // По ТЗ этого метода нет
        this.empty = undefined;
    }

    _validateIndex(index) {
        if (index >= 0 && index < this.length) return;
        throw new RangeError();
    }

    insertAt(index, item) {
        this._validateIndex(index);
        this._items[index] = item;
    }

    getAt(index) {
        this._validateIndex(index);
        return this._items[index];
    }
};

// Объект был бы неплох, но для этого элементы 
// должны уникально кастоваться к строке
class Set extends Items {
    has(item) {
        return this._items.includes(item);
    }

    insert(item) {
        if ( this.has(item) ) return;
        this._items.push(item);
    }

    remove(item) {
        const idx = this._items.indexOf(item);
        if (idx === -1) return;

        // Перемещаем последний элемент на место удаляемого
        const temp = this._items[this.length - 1];
        this._items[idx] = temp;
        // Удаляем последний (изобретите remove)
        // Порядок сокрыт, поэтому пользователю без разницы 
        this._items.pop();
    }

    intersect(set) {
        if (!(set instanceof Set)) return null;

        const result = new Set();
        this._items
            .filter(item => set.has(item))
            .forEach(item => result.insert(item));
        return result;
    }
    union(set){
        if (!(set instanceof Set)) return null;

        const result = new Set();
        this._items.forEach(item => result.insert(item));
        set._items.forEach(item => result.insert(item));
        return result;
    }
}

exports.Collection = Collection;
exports.Queue = Queue;
exports.FixedArray = FixedArray;
exports.Set = Set;
