'use strict';

function ToolStorage(room, capacity) {
    this.stored = 0;
    this.capacity = (Number.isInteger(capacity) && capacity > 0)? 
        capacity 
        : 1;
    this.storage = [];
    this.room = (typeof room === 'string' && room.trim().length > 0)? 
        room.trim() 
        : 'Unknown room';
}

ToolStorage.prototype.describe = function() {
    return `[${this.room} storage] stored: ${this.stored}/${this.capacity}; tools: ${this.storage.join(', ')}`;
}

ToolStorage.prototype.place = function(tools) {
    if (typeof tools === 'string') tools = [tools];
    if (!Array.isArray(tools)) return false;

    tools = tools.map(t => t.trim())
    if (tools.length < 1 || tools.some(t => t === '*' || t === '')) {
        return false;
    }
    if (this.stored + tools.length > this.capacity) {
        return false;
    }
    this.storage.push(...tools);
    this.stored = this.storage.length;
    return true;
}

ToolStorage.prototype.take = function(q) {
    if (q === '*') q = this.stored;

    if (typeof q === 'number'){
        // Взять q позиций с конца
        if (!Number.isInteger(q) || q < 1 || q > this.stored) {
            return [null, false];
        }
        const selected = this.storage.slice(this.stored-q);
        this.storage = this.storage.slice(0, this.stored-q);
        this.stored = this.storage.length;
        return [selected, true];
    }
    if (typeof q === 'string') q = [q];
    if (Array.isArray(q)) {
        // Взять все инструменты из q
        q = q.map(t => t.trim())
        if (q.length < 1 || q.length > this.stored) {
            return [null, false];
        }

        const filtered = this.storage.slice();
        const selected = [];
        for (const tool of q) {
            const i = filtered.indexOf(tool);
            if (i === -1) return [null, false];
            const t = filtered.splice(i, 1);
            selected.push(...t);
        }

        this.storage = filtered;
        this.stored = this.storage.length;
        return [selected, true];
    }
    return [null, false];
}

module.exports = ToolStorage;