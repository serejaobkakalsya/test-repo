document.addEventListener("DOMContentLoaded", () => {
    рисоватьТаблицу();
    настройкаМеню();
    настройкаДобавления();
    настройкаГрафиков();
    настройкаЗарплаты();
    настройкаНастроек();
    обновитьСелекты();
    oninput();
});

let текущаяСортировка = "фио";
let направление = "возр";

function рисоватьТаблицу() {
    let поиск = document.getElementById("поиск")?.value.toLowerCase() || "";
    let фильтр = document.getElementById("фильтр-должность")?.value || "все";
    
    let данные = списокСотров.filter(ч => {
        let совпад = ч.фио.toLowerCase().includes(поиск) || ч.должность.toLowerCase().includes(поиск);
        let долг = (фильтр == "все") || (ч.должность == фильтр);
        return совпад && долг;
    });
    
    данные.sort((a,b) => {
        let x = a[текущаяСортировка];
        let y = b[текущаяСортировка];
        if (текущаяСортировка == "ставка") {
            x = parseFloat(x);
            y = parseFloat(y);
        }
        if (направление == "возр") return x > y ? 1 : -1;
        else return x < y ? 1 : -1;
    });
    
    let тело = document.getElementById("таблица-тело");
    тело.innerHTML = "";
    for (let ч of данные) {
        let р = тело.insertRow();
        р.insertCell(0).innerText = ч.фио;
        р.insertCell(1).innerText = ч.должность;
        р.insertCell(2).innerText = ч.ставка + " ₽";
        let ячейка = р.insertCell(3);
        ячейка.innerHTML = `<button class="ред" data-id="${ч.id}">Правка</button> <button class="дел" data-id="${ч.id}">Увол</button>`;
    }
    
    document.querySelectorAll(".дел").forEach(б => {
        б.onclick = () => {
            if (confirm("Уволить?")) {
                уволитьЧела(parseInt(б.dataset.id));
                рисоватьТаблицу();
                обновитьСелекты();
            }
        };
    });
    
    document.querySelectorAll(".ред").forEach(б => {
        б.onclick = () => {
            let ид = parseInt(б.dataset.id);
            let чел = списокСотров.find(ч => ч.id == ид);
            let ф = prompt("ФИО", чел.фио);
            let д = prompt("Должность", чел.должность);
            let с = parseFloat(prompt("Ставка", чел.ставка));
            if (ф) чел.фио = ф;
            if (д) чел.должность = д;
            if (!isNaN(с) && с > 0) чел.ставка = с;
            обновитьЧела(ид, { фио: чел.фио, должность: чел.должность, ставка: чел.ставка });
            рисоватьТаблицу();
            обновитьСелекты();
        };
    });
}

function настройкаМеню() {
    let кн = document.querySelectorAll(".кнопка-меню");
    let стр = document.querySelectorAll(".страница");
    кн.forEach(к => {
        к.onclick = () => {
            let ид = к.dataset.page + "-стр";
            кн.forEach(кк => кк.classList.remove("активная"));
            к.classList.add("активная");
            стр.forEach(сс => сс.classList.remove("активная-страница"));
            document.getElementById(ид).classList.add("активная-страница");
            if (к.dataset.page == "список") рисоватьТаблицу();
            if (к.dataset.page == "график") показатьГрафик();
        };
    });
}

function настройкаДобавления() {
    document.getElementById("кнопка-добавить").onclick = () => {
        let фио = document.getElementById("фио-нового").value.trim();
        let должность = document.getElementById("должность-нового").value;
        let ставка = parseFloat(document.getElementById("ставка-нового").value);
        let фото = document.getElementById("фото-нового").value;
        if (!фио) { alert("ФИО надо"); return; }
        if (ставка <= 0) { alert("Ставка норм"); return; }
        добавитьЧела({ фио, должность, ставка, фото });
        рисоватьТаблицу();
        обновитьСелекты();
        alert("Добавлен");
        document.getElementById("фио-нового").value = "";
    };
}

function настройкаГрафиков() {
    document.getElementById("сохранить-график").onclick = () => {
        let сел = document.getElementById("выбор-сотра-график");
        let ид = parseInt(сел.value);
        let дни = [];
        document.querySelectorAll(".дни input:checked").forEach(ch => дни.push(ch.value));
        let нач = document.getElementById("начало").value;
        let кон = document.getElementById("конец").value;
        сохранитьГрафик(ид, { дни, начало: нач, конец: кон });
        alert("Сохранено");
    };
}

function показатьГрафик() {
    let сел = document.getElementById("выбор-сотра-график");
    if (!сел.value) return;
    let ид = parseInt(сел.value);
    let граф = взятьГрафик(ид);
    let чеки = document.querySelectorAll(".дни input");
    чеки.forEach(ch => ch.checked = false);
    if (граф && граф.дни) {
        чеки.forEach(ch => {
            if (граф.дни.includes(ch.value)) ch.checked = true;
        });
        document.getElementById("начало").value = граф.начало || "09:00";
        document.getElementById("конец").value = граф.конец || "18:00";
    }
}

function настройкаЗарплаты() {
    document.getElementById("рассчитать").onclick = () => {
        let сел = document.getElementById("выбор-сотра-зп");
        let ид = parseInt(сел.value);
        let чел = списокСотров.find(ч => ч.id == ид);
        let час = parseFloat(document.getElementById("часы").value);
        if (isNaN(час)) { alert("Часы введи"); return; }
        let сумма = час * чел.ставка;
        let блок = document.getElementById("результат");
        блок.innerHTML = `<b>${чел.фио}</b><br>${час} ч × ${чел.ставка}₽ = <h2>${сумма} ₽</h2>`;
        let кн = document.getElementById("скачать-зп");
        кн.disabled = false;
        кн.onclick = () => {
            let данные = { имя: чел.фио, часы: час, ставка: чел.ставка, зарплата: сумма };
            let json = JSON.stringify(данные, null, 2);
            let блоб = new Blob([json], {type: "application/json"});
            let ссылка = URL.createObjectURL(блоб);
            let а = document.createElement("a");
            а.href = ссылка;
            а.download = `зп_${чел.фио}.json`;
            а.click();
            URL.revokeObjectURL(ссылка);
        };
    };
}

function настройкаНастроек() {
    document.getElementById("сброс").onclick = () => {
        if (confirm("Сброс всех данных?")) {
            сбросВсех();
            рисоватьТаблицу();
            обновитьСелекты();
            alert("Готово");
        }
    };
    document.getElementById("экспорт-всех").onclick = () => {
        let json = JSON.stringify(списокСотров, null, 2);
        let блоб = new Blob([json], {type: "application/json"});
        let ссылка = URL.createObjectURL(блоб);
        let а = document.createElement("a");
        а.href = ссылка;
        а.download = "все_сотры.json";
        а.click();
    };
}

function обновитьСелекты() {
    let селГ = document.getElementById("выбор-сотра-график");
    let селЗ = document.getElementById("выбор-сотра-зп");
    if (селГ) {
        селГ.innerHTML = "";
        for (let ч of списокСотров) {
            let оп = document.createElement("option");
            оп.value = ч.id;
            оп.innerText = ч.фио;
            селГ.appendChild(оп);
        }
        if (списокСотров.length > 0) показатьГрафик();
        селГ.onchange = () => показатьГрафик();
    }
    if (селЗ) {
        селЗ.innerHTML = "";
        for (let ч of списокСотров) {
            let оп = document.createElement("option");
            оп.value = ч.id;
            оп.innerText = `${ч.фио} (${ч.ставка}₽)`;
            селЗ.appendChild(оп);
        }
    }
}

function oninput() {
    let поиск = document.getElementById("поиск");
    let фильтр = document.getElementById("фильтр-должность");
    if (поиск) поиск.oninput = () => рисоватьТаблицу();
    if (фильтр) фильтр.onchange = () => рисоватьТаблицу();
    document.querySelectorAll("th[data-сорт]").forEach(th => {
        th.onclick = () => {
            let поле = th.dataset.сорт;
            if (текущаяСортировка == поле) {
                направление = направление == "возр" ? "убыв" : "возр";
            } else {
                текущаяСортировка = поле;
                направление = "возр";
            }
            рисоватьТаблицу();
        };
    });
}