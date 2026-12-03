'use strict';

const ToolStorage = require('./ToolStorage')

function hashOf(s) {
    let hash = 0;
    for (let i = 0; i < s.length; i++) {
        const chr = s.charCodeAt(i);
        hash = ((hash << 5) - hash) + chr;
        hash |= 0;
    }
    return hash;
}

function LockedToolStorage(room, capacity, accessCode) {
    if (typeof accessCode !== 'string' || accessCode.trim().length === 0) {
        throw new TypeError('invalid access code');
    }
    Object.defineProperty(this, 'accessCodeHash', {
        value: hashOf(accessCode.trim()),
        writable: true
    });
    this.base = ToolStorage.prototype;
    ToolStorage.call(this, room, capacity);
}

LockedToolStorage.prototype = Object.create(ToolStorage.prototype);
LockedToolStorage.prototype.constructor = LockedToolStorage;

LockedToolStorage.prototype.testCode = function(accessCode) {
    if (typeof accessCode !== 'string' || accessCode.trim().length === 0){
        return false
    }
    if (hashOf(accessCode.trim()) !== this.accessCodeHash) {
        return false;
    }
    return true;
}

LockedToolStorage.prototype.changeCode = function(accessCode, newCode) {
    if (!this.testCode(accessCode)) return false;
    if (typeof newCode !== 'string' || newCode.trim().length === 0){
        return false
    }
    this.accessCodeHash = hashOf(newCode.trim());
    return true;
}

LockedToolStorage.prototype.describe = function() {
    let s = this.base.describe.call(this);
    return s.replace(' storage]', ' locked storage]') + '; access code: exists';
}

LockedToolStorage.prototype.place = function(q, accessCode) {
    if (!this.testCode(accessCode)) return false;
    return this.base.place.call(this, q);
}

LockedToolStorage.prototype.take = function(q, accessCode) {
    if (!this.testCode(accessCode)) return [null, false];
    return this.base.take.call(this, q);
}

module.exports = LockedToolStorage;