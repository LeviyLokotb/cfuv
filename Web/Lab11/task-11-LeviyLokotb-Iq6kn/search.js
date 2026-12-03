'use strict';

const search = document.getElementById('filter-input');
search.addEventListener("input", _ => renderCatalogFiltered());

function renderCatalogFiltered(){
    const prompt = search.value.trim().toLowerCase();
    if (!prompt) {
        renderCatalog(products);
        return;
    }
    
    const filtered = [];
    for (let p of products) {
        const idxs = [];
        while(true) {
            const idx = p.title.toLowerCase().indexOf(prompt, idxs[idxs.length-1]+1);
            if (idx == -1) break;
            idxs.push(idx);
        }

        if (idxs.length == 0) continue;
        
        filtered.push({
            ...p, 
            highlight: {
                idxs: idxs,
                len: prompt.length
            } 
        });
    }
    
    renderCatalog(filtered);

    logToHistory(`Отображены результаты по запросу: ${prompt}`);
}

const filterClr = document.getElementById('filter-clear');
filterClr.addEventListener('click', _ => {
    search.value = '';
    renderCatalog(products);
    logToHistory('Поле поиска очищено');
})