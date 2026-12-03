'use strict';

const ToolStorage = require('./ToolStorage');
const LockedToolStorage = require('./LockedToolStorage');

let passed = 0, failed = 0;
function check(name, cond) {
    if (cond) { passed++; console.log(`✔ ${name}`); }
    else       { failed++; console.log(`✘ ${name}`); }
}

// ============================================================
// T1. ToolStorage: создание и валидация параметров
// ============================================================
{
    const a = new ToolStorage('Workshop', 3);
    check('T1.1 room сохранён', a.room === 'Workshop');
    check('T1.2 capacity сохранён', a.capacity === 3);
    check('T1.3 storage пуст', Array.isArray(a.storage) && a.storage.length === 0);
    check('T1.4 stored = 0', a.stored === 0);

    const bad = new ToolStorage('', -5);        // дефолты
    check('T1.5 capacity<=0 → 1', bad.capacity === 1);
    check('T1.6 пустой room → Unknown room', bad.room === 'Unknown room');
}

// ============================================================
// T2. ToolStorage: place — успех, отказ, вместимость
// ============================================================
{
    const a = new ToolStorage('A', 3);
    check('T2.1 place(["hammer","saw"]) → true', a.place(['hammer', 'saw']) === true);
    check('T2.2 stored = 2', a.stored === 2);
    check('T2.3 place(["wrench","drill"]) → false (переполнение)', a.place(['wrench', 'drill']) === false);
    check('T2.4 place("*") → false', a.place('*') === false);
    check('T2.5 place("") → false', a.place('') === false);
    check('T2.6 place(42) → false', a.place(42) === false);
    check('T2.7 хранилище не изменилось после отказов', a.stored === 2);
}

// ============================================================
// T3. ToolStorage: take — число (с конца), строка, массив
// ============================================================
{
    const a = new ToolStorage('A', 5);
    a.place(['a', 'b', 'c', 'd']);

    const [picked, ok] = a.take(2);
    check('T3.1 take(2) → true', ok === true);
    check('T3.2 взяты последние 2', picked.length === 2 && picked[0] === 'c' && picked[1] === 'd');
    check('T3.3 stored = 2', a.stored === 2);

    const [byName, ok2] = a.take(['a']);
    check('T3.4 take(["a"]) → true', ok2 === true);
    check('T3.5 взято ровно один', byName.length === 1 && byName[0] === 'a');

    const [none, ok3] = a.take(99);
    check('T3.6 take(99) → false', ok3 === false && none === null);
    check('T3.7 take(1.5) → false (не целое)', a.take(1.5)[1] === false);
    check('T3.8 take("*") → взять всё', a.take('*')[1] === true && a.stored === 0);
}

// ============================================================
// T4. ToolStorage: take с дубликатами (multiset)
// ============================================================
{
    const a = new ToolStorage('A', 5);
    a.place(['hammer', 'hammer', 'saw']);

    const [picked, ok] = a.take(['hammer']);
    check('T4.1 take(["hammer"]) → true', ok === true);
    check('T4.2 забран ровно один "hammer"', picked.length === 1 && picked[0] === 'hammer');
    check('T4.3 в storage осталось 1 hammer + saw', a.storage.length === 2);
    check('T4.4 повторный take(["hammer"]) находит оставшийся', a.take(['hammer'])[1] === true);
}

// ============================================================
// T5. ToolStorage: атомарность take по именам
// ============================================================
{
    const a = new ToolStorage('A', 3);
    a.place(['a', 'b']);

    const [res, ok] = a.take(['a', 'nonexistent']);
    check('T5.1 take с отсутствующим → false', ok === false);
    check('T5.2 storage не тронут', a.storage.length === 2 && a.stored === 2);
}

// ============================================================
// T6. Общий прототип: методы и независимость экземпляров
// ============================================================
{
    const a = new ToolStorage('A', 3);
    const b = new ToolStorage('B', 3);

    check('T6.1 place общий (из прототипа)', a.place === b.place && a.place === ToolStorage.prototype.place);
    check('T6.2 take общий',  a.take === b.take);
    check('T6.3 describe общий', a.describe === b.describe);

    a.place(['hammer']);
    check('T6.4 изменение a не влияет на b', a.stored === 1 && b.stored === 0);
    check('T6.5 storage — разные массивы', a.storage !== b.storage);
    check('T6.6 поле room — своё', a.hasOwnProperty('room') && ToolStorage.prototype.hasOwnProperty('room') === false);
    check('T6.7 метод place — не своё', a.hasOwnProperty('place') === false);
}

// ============================================================
// T7. LockedToolStorage: конструктор, цепочка, наследование
// ============================================================
{
    const v = new LockedToolStorage('Vault', 2, '1234');

    check('T7.1 базовые поля через родителя', v.room === 'Vault' && v.capacity === 2 && v.stored === 0);
    check('T7.2 своё поле accessCodeHash есть', typeof v.accessCodeHash === 'number');
    check('T7.3 прототипы не склеены', LockedToolStorage.prototype !== ToolStorage.prototype);
    check('T7.4 цепочка: дочерний → родительский',
        Object.getPrototypeOf(LockedToolStorage.prototype) === ToolStorage.prototype);
    check('T7.5 constructor восстановлен', v.constructor === LockedToolStorage);
    check('T7.6 instanceof оба', (v instanceof LockedToolStorage) && (v instanceof ToolStorage));

    check('T7.7 пустой код → TypeError', (() => {
        try { new LockedToolStorage('V', 1, ''); return false; }
        catch (e) { return e instanceof TypeError; }
    })());
}

// ============================================================
// T8. LockedToolStorage: поведение (код, describe, place/take)
// ============================================================
{
    const v = new LockedToolStorage('Vault', 3, '1234');

    check('T8.1 testCode("1234") → true',  v.testCode('1234') === true);
    check('T8.2 testCode("wrong") → false', v.testCode('wrong') === false);
    check('T8.3 testCode("") → false',      v.testCode('') === false);

    check('T8.4 place без кода → false', v.place(['hammer']) === false);
    check('T8.5 place с кодом → true',   v.place(['hammer'], '1234') === true);
    check('T8.6 describe НЕ раскрывает хеш',
        v.describe().includes('access code: exists') && !v.describe().includes(String(v.accessCodeHash)));
    check('T8.7 describe содержит "locked storage"', v.describe().includes('locked storage'));

    const [bad, okBad] = v.take(1, 'wrong');
    check('T8.8 take с неверным кодом → [null,false]', okBad === false && bad === null);

    const [good, okGood] = v.take(1, '1234');
    check('T8.9 take с верным кодом → [["hammer"], true]',
        okGood === true && good.length === 1 && good[0] === 'hammer');

    check('T8.10 changeCode("1234","0000") → true', v.changeCode('1234', '0000') === true);
    check('T8.11 старый код больше не работает', v.testCode('1234') === false);
    check('T8.12 новый код работает', v.testCode('0000') === true);
    check('T8.13 changeCode на пустой → false',
        v.changeCode('0000', '') === false && v.testCode('0000') === true);

    check('T8.14 хеш не виден в Object.entries (если enumerable:false)',
        !Object.keys(v).includes('accessCodeHash'));
}

// ============================================================
// Итог
// ============================================================
console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;