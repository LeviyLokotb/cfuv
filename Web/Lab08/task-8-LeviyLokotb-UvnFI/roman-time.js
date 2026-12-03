'use strict';

/**
 * @param {String} time – время в формате HH:MM (например, 09:05)
 * @returns {String} – время римскими цифрами (IX:V)
 */
function romanTime(time) {
    const times = time.split(':');
    if (times.length != 2) throw new TypeError('Invalid time format');

    for (const t of times){
        // Избегаем преобразования '' в 0
        if (t === '') throw new TypeError('Invalid time format: empty part');
    }

    const hh = Number(times[0]);
    const mm = Number(times[1]);

    if (isNaN(hh) || hh<0 || hh>23) throw new TypeError('Invalid time format: HH');
    if (isNaN(mm) || mm<0 || mm>59) throw new TypeError('Invalid time format: MM');
    
    let toRoman = (num) => {
        if (num == 0) return 'N';
        const map = [
            ['L',  50],
            ['XL', 40],
            ['X',  10],
            ['IX',  9],
            ['V',   5],
            ['IV',  4],
            ['I',   1] 
        ] 
        let res = '';
        for (const [rune, val] of map) {
            while (num - val >= 0) {
                num -= val;
                res += rune;
            }
        }
        return res
    }

    return `${toRoman(hh)}:${toRoman(mm)}`
}

module.exports = romanTime;
