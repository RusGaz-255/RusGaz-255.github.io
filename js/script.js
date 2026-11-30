let texts = [
    {
        name: "Утро в городе",
        text: "Ранним утром город постепенно просыпается. На улицах появляются первые прохожие, открываются небольшие кафе, а солнечный свет отражается в окнах домов."
    },
    {
        name: "Сила привычки",
        text: "Большие перемены часто начинаются с небольших действий. Если каждый день уделять немного времени полезному делу, постепенно оно становится привычкой."
    },
    {
        name: "Путешествие",
        text: "Путешествия помогают увидеть мир с другой стороны. Новые города, незнакомые улицы и разговоры с интересными людьми оставляют яркие впечатления."
    },
    {
        name: "Технологии",
        text: "Современные технологии помогают людям учиться, работать и общаться на расстоянии. С их помощью можно быстро находить нужную информацию и делиться идеями."
    },
    {
        name: "Книга",
        text: "Хорошая книга открывает дверь в удивительный мир. Читатель может отправиться в далёкое путешествие, познакомиться с необычными героями и узнать что-то новое."
    },
    {
        name: "Маленькие шаги",
        text: "Не обязательно делать всё сразу, чтобы добиться результата. Иногда достаточно выбрать одну понятную цель и уделять ей внимание каждый день."
    }
];

let text_select = document.getElementById("text_select");
let text_block = document.getElementById("text");
let user_text = document.getElementById("user_text");
let speed_block = document.getElementById("speed");
let accuracy_block = document.getElementById("accuracy");
let time_block = document.getElementById("time");
let info = document.getElementById("info");
let finish = document.getElementById("finish");

let current_text = texts[0].text;
let start_time = 0;
let timer = null;
let is_finish = false;
let results = [];

function show_text(){
    let typed = user_text.value;
    text_block.innerHTML = "";

    for(let i = 0; i < current_text.length; i++){
        let symbol = document.createElement("span");
        symbol.textContent = current_text[i];

        if(i < typed.length){
            if(typed[i] == current_text[i]){
                symbol.className = "correct";
            }
            else{
                symbol.className = "wrong";
            }
        }

        if(i == typed.length && !is_finish){
            symbol.classList.add("active");
        }

        text_block.appendChild(symbol);
    }
}

function get_time(){
    if(start_time == 0){
        return 0;
    }
    return Math.floor((Date.now() - start_time) / 1000);
}

function show_time(){
    let seconds = get_time();
    let minutes = Math.floor(seconds / 60);
    let rest_seconds = seconds % 60;

    let min_text = String(minutes).padStart(2, "0");
    let sec_text = String(rest_seconds).padStart(2, "0");

    time_block.textContent = min_text + ":" + sec_text;
}

function update_page(){
    let typed = user_text.value;
    let correct = 0;

    for(let i = 0; i < typed.length; i++){
        if(typed[i] == current_text[i]){
            correct++;
        }
    }

    let accuracy = 100;
    if(typed.length > 0){
        accuracy = Math.round(correct / typed.length * 100);
    }

    let seconds = get_time();
    let speed = 0;
    if(seconds > 0){
        speed = Math.round(typed.length / seconds * 60);
    }

    speed_block.textContent = speed;
    accuracy_block.textContent = accuracy;

    if(start_time == 0){
        info.textContent = "Таймер начнётся после первого символа";
    }
    else{
        info.textContent = "Тренировка идёт";
    }

    show_time();
    show_text();
}

function show_results(){
    let history = document.getElementById("history");
    history.innerHTML = "";

    if(results.length == 0){
        history.innerHTML = "<tr><td colspan='4'>Пока попыток нет</td></tr>";
        return;
    }

    for(let i = 0; i < results.length; i++){
        let row = document.createElement("tr");
        row.innerHTML = "<td>" + results[i].date + "</td>" +
            "<td>" + results[i].name + "</td>" +
            "<td>" + results[i].speed + " зн/мин</td>" +
            "<td>" + results[i].accuracy + "%</td>";
        history.appendChild(row);
    }
}

function save_results(){
    localStorage.setItem("typing_results", JSON.stringify(results));
}

function load_results(){
    let saved = localStorage.getItem("typing_results");
    if(saved != null){
        results = JSON.parse(saved);
    }
    show_results();
}

function finish_test(){
    is_finish = true;
    clearInterval(timer);

    let seconds = get_time();
    let correct = 0;
    let typed = user_text.value;

    for(let i = 0; i < typed.length; i++){
        if(typed[i] == current_text[i]){
            correct++;
        }
    }

    let accuracy = Math.round(correct / typed.length * 100);
    let speed = 0;
    if(seconds > 0){
        speed = Math.round(typed.length / seconds * 60);
    }

    let date = new Date().toLocaleString("ru-RU");
    let name = texts[Number(text_select.value)].name;

    results.unshift({
        date: date,
        name: name,
        speed: speed,
        accuracy: accuracy
    });

    results = results.slice(0, 5);
    save_results();
    show_results();

    document.getElementById("finish_text").textContent =
        "Скорость: " + speed + " знаков в минуту. Точность: " + accuracy + "%.";

    finish.style.display = "block";
    info.textContent = "Попытка завершена";
    user_text.disabled = true;
    show_text();
}

user_text.addEventListener("input", function(){
    if(is_finish){
        return;
    }

    if(user_text.value.length > current_text.length){
        user_text.value = user_text.value.substring(0, current_text.length);
    }

    if(user_text.value.length > 0 && start_time == 0){
        start_time = Date.now();
        timer = setInterval(update_page, 500);
    }

    update_page();

    if(user_text.value.length == current_text.length){
        finish_test();
        update_page();
    }
});

text_select.addEventListener("change", function(){
    current_text = texts[Number(text_select.value)].text;
    restart_test();
});

document.getElementById("restart").addEventListener("click", function(){
    restart_test();
});

function restart_test(){
    clearInterval(timer);
    timer = null;
    start_time = 0;
    is_finish = false;
    user_text.value = "";
    user_text.disabled = false;
    finish.style.display = "none";
    update_page();
}

load_results();
update_page();
