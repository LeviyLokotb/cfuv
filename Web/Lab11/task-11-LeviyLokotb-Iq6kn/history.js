'use strict';

var historyLog = [];
const HISTORY_MAX_LENGTH = 5;

const historyList = document.getElementById('history-list');

function renderHistory() {
    if (historyLog.length == 0) {
        const info = document.createElement('em');
        info.textContent = 'Empty';
        historyList.replaceChildren(info);
        return;
    }

    let childs = [];

    const li = document.createElement('li');
    for (let i = historyLog.length-1; i>=0; i--) {
        const record = historyLog[i];
        const curLi = li.cloneNode();
        curLi.textContent = `[${record.timestamp.toLocaleTimeString()}] ${record.message}`;

        childs.push(curLi);
    }
    historyList.replaceChildren(...childs);
}
renderHistory();

function logToHistory(message) {
    historyLog.push({ message: message, timestamp: new Date() })

    if (historyLog.length > HISTORY_MAX_LENGTH)
        historyLog = historyLog.slice(historyLog.length - HISTORY_MAX_LENGTH);

    renderHistory();
}