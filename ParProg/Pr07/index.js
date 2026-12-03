'use strict';

const ToolStorage = require('./ToolStorage')

console.log('========# Создание независимых экземпляров #========');

const commonTools = new ToolStorage('Common', 3);
const futuristicTools = new ToolStorage('SpaceShip', 3);

console.log( 'Common tools before:', Object.entries(commonTools) );
console.log( 'Futuristic tools before:', Object.entries(futuristicTools) );

commonTools.place(['молоток', 'пила']);
futuristicTools.place(['звуковая отвёртка', 'лазерный меч']);

console.log();
console.log(`commonTools.place(['молоток', 'пила']);`);
console.log(`futuristicTools.place(['звуковая отвёртка', 'лазерный меч']);`);
console.log();

console.log( 'Common tools after:', Object.entries(commonTools) );
console.log( 'Futuristic tools after:', Object.entries(futuristicTools) );

console.log();
console.log('## Сравнение ссылок');
console.log('commonTools === futuristicTools;');
console.log(`> ${commonTools === futuristicTools}`);
console.log('commonTools.take === futuristicTools.take;');
console.log(`> ${commonTools.take === futuristicTools.take}`);
console.log();

console.log('========# Создание и проверка дочернего объекта #========');
const LockedToolStorage = require('./LockedToolStorage');

const pocketTools = new LockedToolStorage('Private', 1, 'qbfjotld');

console.log( 'Pocket tools:', Object.entries(pocketTools) );
console.log();

console.log('## Вызов describe для экземпляров базового и дочернего классов');
console.log('Common tools:');
console.log(commonTools.describe());
console.log('Pocket tools:');
console.log(pocketTools.describe());
console.log();

console.log('## Сравнение ссылок');
console.log('commonTools === pocketTools;');
console.log(`> ${commonTools === pocketTools}`);
console.log('commonTools.describe === pocketTools.describe;');
console.log(`> ${commonTools.describe === pocketTools.describe}`);
console.log();

console.log('========# instanceof и isPrototypeOf #========');

console.log('## Дочерний объект относительно обоих конструкторов');
console.log('pocketTools instanceof LockedToolStorage;');
console.log(`> ${pocketTools instanceof LockedToolStorage}`);
console.log('pocketTools instanceof ToolStorage;');
console.log(`> ${pocketTools instanceof ToolStorage}`);
console.log('LockedToolStorage.prototype.isPrototypeOf(pocketTools);');
console.log(`> ${LockedToolStorage.prototype.isPrototypeOf(pocketTools)}`);
console.log('ToolStorage.prototype.isPrototypeOf(pocketTools);');
console.log(`> ${ToolStorage.prototype.isPrototypeOf(pocketTools)}`);
console.log();

console.log('## Базовый объект относительно дочернего конструктора');
console.log('commonTools instanceof LockedToolStorage;');
console.log(`> ${commonTools instanceof LockedToolStorage}`);
console.log('LockedToolStorage.prototype.isPrototypeOf(commonTools);');
console.log(`> ${LockedToolStorage.prototype.isPrototypeOf(commonTools)}`);
console.log();

console.log('## Посторонний литерал');
const stranger = {};
console.log('stranger instanceof ToolStorage;');
console.log(`> ${stranger instanceof ToolStorage}`);
console.log('stranger instanceof LockedToolStorage;');
console.log(`> ${stranger instanceof LockedToolStorage}`);
console.log('ToolStorage.prototype.isPrototypeOf(stranger);');
console.log(`> ${ToolStorage.prototype.isPrototypeOf(stranger)}`);
console.log('LockedToolStorage.prototype.isPrototypeOf(stranger);');
console.log(`> ${LockedToolStorage.prototype.isPrototypeOf(stranger)}`);
console.log();