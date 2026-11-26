// 73 months (September 1939 - September 1945): monthly geopolitical control & historical summaries
(function (root) {
  var FACTION_META = {
    allies: {
      id: 'allies',
      label: 'Союзники (Антигитлеровская коалиция)',
      shortLabel: 'Союзники',
      color: '#2c6da8',
      border: '#5a9bd5',
      fillOpacity: 0.62
    },
    ussr_prewar: {
      id: 'ussr_prewar',
      label: 'СССР (1939–июнь 1941, до вступления в войну с Германией)',
      shortLabel: 'СССР (1939–VI.1941)',
      color: '#9c4135',
      border: '#c96557',
      fillOpacity: 0.62
    },
    ussr: {
      id: 'ussr',
      label: 'СССР (Антигитлеровская коалиция, с 22.06.1941)',
      shortLabel: 'СССР',
      color: '#c23b2b',
      border: '#eb6c5d',
      fillOpacity: 0.66
    },
    china: {
      id: 'china',
      label: 'Китайская Республика (союзники в войне против Японии)',
      shortLabel: 'Китай',
      color: '#2a8579',
      border: '#4eb3a6',
      fillOpacity: 0.62
    },
    axis: {
      id: 'axis',
      label: 'Страны «Оси» и союзники (Германия, Италия, Япония и др.)',
      shortLabel: 'Ось',
      color: '#3f4354',
      border: '#727894',
      fillOpacity: 0.72
    },
    axis_occupied: {
      id: 'axis_occupied',
      label: 'Территории, оккупированные державами «Оси»',
      shortLabel: 'Оккуп. Осью',
      color: '#5a454b',
      border: '#995c66',
      fillOpacity: 0.68
    },
    vichy: {
      id: 'vichy',
      label: 'Режим Виши (Франция и колонии, 1940–1942)',
      shortLabel: 'Виши',
      color: '#735970',
      border: '#a1829d',
      fillOpacity: 0.64
    },
    allies_occupied: {
      id: 'allies_occupied',
      label: 'Зоны оккупации Союзников (Германия/Япония, 1945)',
      shortLabel: 'Оккуп. Союзников',
      color: '#46749e',
      border: '#7bb1e0',
      fillOpacity: 0.64
    },
    neutral: {
      id: 'neutral',
      label: 'Нейтральные государства',
      shortLabel: 'Нейтральные',
      color: '#9c9278',
      border: '#bfb59b',
      fillOpacity: 0.50
    }
  };

  // Baseline control on 1939-09 for all 173 features in world_1939.js
  var INITIAL_FACTIONS = {
    // Axis & Axis spheres (Sept 1, 1939)
    germany: 'axis',
    austria: 'axis',
    bohemia_moravia: 'axis',
    slovakia: 'axis',
    italy_north: 'axis', // Pact of Steel / non-belligerent until June 10, 1940
    italy_south: 'axis',
    libya: 'axis',
    eritrea_italy: 'axis',
    ethiopia_italy: 'axis',
    italian_somaliland: 'axis',
    albania: 'axis', // Occupied/annexed by Italy in April 1939
    japan: 'axis',
    korea: 'axis',
    manchukuo: 'axis',
    taiwan: 'axis',
    japanese_mandate: 'axis',

    // USSR & Mongolia
    ussr: 'ussr_prewar',
    mongolia: 'ussr_prewar',

    // China fighting Japan since 1937
    china: 'china',
    xinjiang: 'china',

    // Allies at war in Sept 1939 (Britain, Commonwealth, France & empires, Poland)
    united_kingdom: 'allies',
    canada: 'allies',
    australia: 'allies',
    new_zealand: 'allies',
    union_of_south_africa: 'allies',
    dominion_of_newfoundland: 'allies',
    british_raj: 'allies',
    burma: 'allies',
    ceylon: 'allies',
    malaysia: 'allies',
    brunei: 'allies',
    hong_kong: 'allies',
    egypt: 'allies',
    sudan: 'allies',
    mandatory_palestine_gb: 'allies',
    transjordan: 'allies',
    iraq: 'allies',
    kuwait: 'allies',
    muscat_and_oman: 'allies',
    trucial_oman: 'allies',
    qatar: 'allies',
    yemen_uk: 'allies',
    british_somaliland: 'allies',
    kenya: 'allies',
    uganda: 'allies',
    tanzania_united_republic_of: 'allies',
    northern_rhodesia: 'allies',
    southern_rhodesia: 'allies',
    botswana: 'allies',
    swaziland: 'allies',
    lesotho: 'allies',
    malawi: 'allies',
    walbis_bay: 'allies',
    nigeria: 'allies',
    gold_coast: 'allies',
    sierra_leone: 'allies',
    gambia_the: 'allies',
    fiji: 'allies',
    gilbert_and_ellice_islands: 'allies',
    solomon_islands: 'allies',
    tonga: 'allies',
    niue: 'allies',
    samoa: 'allies',
    bahamas: 'allies',
    barbados: 'allies',
    belize: 'allies',
    guyana: 'allies',
    jamaica: 'allies',
    trinidad: 'allies',
    dominica: 'allies',
    grenada: 'allies',
    antigua_and_barbuda: 'allies',
    anguilla: 'allies',
    montserrat: 'allies',
    saint_kitts_and_nevis: 'allies',
    saint_lucia: 'allies',
    saint_vincent_and_the_grenadines: 'allies',
    turks_and_caicos_islands: 'allies',

    france_north: 'allies',
    france_vichy: 'allies',
    algeria_france: 'allies',
    morocco_france: 'allies',
    tunisia: 'allies',
    french_west_africa: 'allies',
    french_equatorial_africa: 'allies',
    french_cameroons: 'allies',
    congo_france: 'allies',
    madagascar_france: 'allies',
    french_somaliland: 'allies',
    syria_lebanon: 'allies',
    french_indochina: 'allies',
    french_guiana: 'allies',
    guadeloupe: 'allies',
    martinique: 'allies',
    saint_barthelemy: 'allies',
    saint_martin: 'allies',
    new_caledonia: 'allies',
    new_hebrides: 'allies',
    wallis_and_futuna_islands: 'allies',
    togo: 'allies',

    poland_west: 'allies',
    poland_east: 'allies',

    // Neutral states in Sept 1939 (including USA, neutrals of Europe, Baltics, Balkans, Latin America)
    united_states: 'neutral',
    philippines: 'neutral',
    puerto_rico: 'neutral',
    united_states_virgin_islands: 'neutral',
    guam: 'neutral',
    wake_island: 'neutral',
    american_samoa: 'neutral',
    netherlands: 'neutral',
    dutch_east_indies: 'neutral',
    suriname: 'neutral',
    netherlands_antilles: 'neutral',
    belgium: 'neutral',
    belgian_congo: 'neutral',
    burundi: 'neutral',
    rwanda_belgium: 'neutral',
    luxembourg: 'neutral',
    denmark: 'neutral',
    iceland: 'neutral',
    greenland: 'neutral',
    norway: 'neutral',
    sweden: 'neutral',
    finland: 'neutral',
    estonia: 'neutral',
    latvia: 'neutral',
    lithuania: 'neutral',
    ireland: 'neutral',
    switzerland: 'neutral',
    spain: 'neutral',
    spanish_sahara: 'neutral',
    rio_de_oro: 'neutral',
    equatorial_guinea: 'neutral',
    portugal: 'neutral',
    angola_portugal: 'neutral',
    mozambique_portugal: 'neutral',
    guinea_bissau: 'neutral',
    andorra: 'neutral',
    hungary: 'neutral',
    romania: 'neutral',
    bulgaria: 'neutral',
    yugoslavia: 'neutral',
    greece: 'neutral',
    turkey: 'neutral',
    iran: 'neutral',
    saudi_arabia: 'neutral',
    afghanistan: 'neutral',
    liberia: 'neutral',
    rapa_nui: 'neutral',
    nepal: 'allies',
    bhutan: 'allies',
    tibet: 'neutral',
    siam: 'neutral',
    mexico: 'neutral',
    cuba: 'neutral',
    haiti: 'neutral',
    dominican_republic: 'neutral',
    guatemala: 'neutral',
    honduras: 'neutral',
    el_salvador: 'neutral',
    nicaragua: 'neutral',
    costa_rica: 'neutral',
    panama: 'neutral',
    colombia: 'neutral',
    venezuela: 'neutral',
    ecuador: 'neutral',
    peru: 'neutral',
    bolivia: 'neutral',
    brazil: 'neutral',
    paraguay: 'neutral',
    uruguay: 'neutral',
    chile: 'neutral',
    argentina: 'neutral'
  };

  // Monthly faction changes applied sequentially from 1939-09 to 1945-09
  var FACTION_CHANGES = {
    '1939-10': {
      poland_west: 'axis_occupied',
      poland_east: 'ussr_prewar'
    },
    '1940-04': {
      denmark: 'axis_occupied',
      norway: 'axis_occupied',
      greenland: 'allies'
    },
    '1940-05': {
      iceland: 'allies',
      netherlands: 'axis_occupied',
      belgium: 'axis_occupied',
      luxembourg: 'axis_occupied',
      dutch_east_indies: 'allies',
      suriname: 'allies',
      netherlands_antilles: 'allies',
      belgian_congo: 'allies',
      burundi: 'allies',
      rwanda_belgium: 'allies'
    },
    '1940-06': {
      france_north: 'axis_occupied',
      france_vichy: 'vichy',
      algeria_france: 'vichy',
      morocco_france: 'vichy',
      tunisia: 'vichy',
      french_west_africa: 'vichy',
      french_equatorial_africa: 'vichy',
      french_cameroons: 'vichy',
      congo_france: 'vichy',
      madagascar_france: 'vichy',
      french_somaliland: 'vichy',
      syria_lebanon: 'vichy',
      french_indochina: 'vichy',
      french_guiana: 'vichy',
      guadeloupe: 'vichy',
      martinique: 'vichy',
      togo: 'vichy',
      estonia: 'ussr_prewar',
      latvia: 'ussr_prewar',
      lithuania: 'ussr_prewar'
    },
    '1940-08': {
      british_somaliland: 'axis_occupied',
      french_equatorial_africa: 'allies',
      french_cameroons: 'allies',
      congo_france: 'allies',
      new_caledonia: 'allies',
      new_hebrides: 'allies'
    },
    '1940-09': {
      french_indochina: 'axis_occupied'
    },
    '1940-10': {
      greece: 'allies'
    },
    '1940-11': {
      hungary: 'axis',
      romania: 'axis'
    },
    '1941-03': {
      bulgaria: 'axis',
      british_somaliland: 'allies'
    },
    '1941-04': {
      yugoslavia: 'axis_occupied',
      greece: 'axis_occupied',
      eritrea_italy: 'allies'
    },
    '1941-05': {
      ethiopia_italy: 'allies',
      italian_somaliland: 'allies',
      iraq: 'allies'
    },
    '1941-06': {
      ussr: 'ussr',
      mongolia: 'ussr',
      finland: 'axis',
      syria_lebanon: 'allies',
      poland_east: 'axis_occupied'
    },
    '1941-07': {
      estonia: 'axis_occupied',
      latvia: 'axis_occupied',
      lithuania: 'axis_occupied'
    },
    '1941-08': {
      iran: 'allies'
    },
    '1941-12': {
      united_states: 'allies',
      puerto_rico: 'allies',
      united_states_virgin_islands: 'allies',
      american_samoa: 'allies',
      philippines: 'allies',
      guam: 'axis_occupied',
      wake_island: 'axis_occupied',
      hong_kong: 'axis_occupied',
      siam: 'axis',
      cuba: 'allies',
      panama: 'allies',
      costa_rica: 'allies',
      dominican_republic: 'allies',
      el_salvador: 'allies',
      guatemala: 'allies',
      haiti: 'allies',
      honduras: 'allies',
      nicaragua: 'allies'
    },
    '1942-02': {
      malaysia: 'axis_occupied',
      brunei: 'axis_occupied'
    },
    '1942-03': {
      dutch_east_indies: 'axis_occupied'
    },
    '1942-04': {
      burma: 'axis_occupied'
    },
    '1942-05': {
      philippines: 'axis_occupied',
      solomon_islands: 'axis_occupied',
      gilbert_and_ellice_islands: 'axis_occupied',
      mexico: 'allies'
    },
    '1942-08': {
      brazil: 'allies'
    },
    '1942-11': {
      france_vichy: 'axis_occupied',
      algeria_france: 'allies',
      morocco_france: 'allies',
      french_west_africa: 'allies',
      togo: 'allies',
      madagascar_france: 'allies',
      tunisia: 'axis_occupied'
    },
    '1942-12': {
      french_somaliland: 'allies'
    },
    '1943-01': {
      libya: 'allies'
    },
    '1943-05': {
      tunisia: 'allies'
    },
    '1943-07': {
      guadeloupe: 'allies',
      martinique: 'allies',
      french_guiana: 'allies'
    },
    '1943-09': {
      italy_south: 'allies',
      italy_north: 'axis'
    },
    '1943-11': {
      gilbert_and_ellice_islands: 'allies',
      solomon_islands: 'allies'
    },
    '1944-01': {
      liberia: 'allies'
    },
    '1944-07': {
      guam: 'allies'
    },
    '1944-08': {
      france_north: 'allies',
      france_vichy: 'allies',
      poland_east: 'ussr',
      romania: 'ussr'
    },
    '1944-09': {
      belgium: 'allies',
      luxembourg: 'allies',
      bulgaria: 'ussr',
      finland: 'allies',
      estonia: 'ussr'
    },
    '1944-10': {
      greece: 'allies',
      latvia: 'ussr',
      lithuania: 'ussr',
      yugoslavia: 'allies'
    },
    '1944-11': {
      albania: 'allies'
    },
    '1945-01': {
      poland_west: 'ussr'
    },
    '1945-02': {
      hungary: 'ussr',
      turkey: 'allies',
      peru: 'allies',
      ecuador: 'allies',
      paraguay: 'allies',
      uruguay: 'allies',
      venezuela: 'allies'
    },
    '1945-03': {
      philippines: 'allies',
      saudi_arabia: 'allies',
      argentina: 'allies'
    },
    '1945-04': {
      slovakia: 'ussr',
      austria: 'allies'
    },
    '1945-05': {
      germany: 'allies_occupied',
      bohemia_moravia: 'allies',
      italy_north: 'allies',
      denmark: 'allies',
      norway: 'allies',
      netherlands: 'allies',
      burma: 'allies'
    },
    '1945-08': {
      manchukuo: 'ussr',
      korea: 'allies',
      malaysia: 'allies',
      brunei: 'allies',
      dutch_east_indies: 'allies',
      french_indochina: 'allies',
      hong_kong: 'allies',
      siam: 'allies'
    },
    '1945-09': {
      japan: 'allies_occupied',
      taiwan: 'china',
      wake_island: 'allies',
      japanese_mandate: 'allies'
    }
  };

  var MONTH_DETAILS = [
    { month: '1939-09', label: 'Сентябрь 1939', phaseTag: 'Начало Второй мировой войны', summary: '1 сентября Германия вторгается в Польшу. 3 сентября Великобритания и Франция объявляют войну Германии. 17 сентября СССР вводит войска в Восточную Польшу.' },
    { month: '1939-10', label: 'Октябрь 1939', phaseTag: 'Раздел Польши и «Странная война»', summary: 'Капитуляция последних польских частей (Коцк, 6 октября). Западная Польша под контролем Рейха, Восточная — СССР. На Западном фронте устанавливается позиционное затишье.' },
    { month: '1939-11', label: 'Ноябрь 1939', phaseTag: '«Странная война»', summary: 'Окончание польской кампании. 30 ноября начинается Советско-финская (Зимняя) война; боевые действия разворачиваются в Карелии и Заполярье.' },
    { month: '1939-12', label: 'Декабрь 1939', phaseTag: 'Зимняя война и Атлантика', summary: 'Тяжёлые бои на линии Маннергейма в Финляндии. В Южной Атлантике происходит бой у залива Ла-Плата и затопление немецкого крейсера «Адмирал граф Шпее».' },
    { month: '1940-01', label: 'Январь 1940', phaseTag: 'Зимняя война', summary: 'Перегруппировка Красной армии на Карельском перешейке, подготовка прорыва линии Маннергейма; морская блокада Германии в Северном море.' },
    { month: '1940-02', label: 'Февраль 1940', phaseTag: 'Прорыв линии Маннергейма', summary: '11 февраля советские войска начинают мощное наступление на Карельском перешейке и прорывают главную полосу финской обороны.' },
    { month: '1940-03', label: 'Март 1940', phaseTag: 'Окончание Зимней войны', summary: '12 марта подписан Московский мирный договор между СССР и Финляндией. Германия готовит операцию «Везерюбунг» против Дании и Норвегии.' },
    { month: '1940-04', label: 'Апрель 1940', phaseTag: 'Вторжение в Скандинавию', summary: '9 апреля вермахт оккупирует Данию и высаживается в Норвегии. Англо-французские войска и флот вступают в бои за Нарвик и Центральную Норвегию.' },
    { month: '1940-05', label: 'Май 1940', phaseTag: 'Блицкриг на Западе', summary: '10 мая Германия вторгается в Нидерланды, Бельгию, Люксембург и Францию. Танковый прорыв через Арденны к Ла-Маншу отрезает союзные армии; эвакуация из Дюнкерка.' },
    { month: '1940-06', label: 'Июнь 1940', phaseTag: 'Падение Франции', summary: '10 июня Италия вступает в войну. 14 июня падает Париж, 22 июня подписано Компьенское перемирие: север Франции оккупирован, на юге создан режим Виши. СССР присоединяет Прибалтику и Бессарабию.' },
    { month: '1940-07', label: 'Июль 1940', phaseTag: 'Битва за Британию', summary: 'Люфтваффе начинает воздушное наступление на британские конвои и аэродромы. Британский флот нейтрализует французские корабли в Мерс-эль-Кебире.' },
    { month: '1940-08', label: 'Август 1940', phaseTag: 'Воздушная битва над Англией', summary: '«День орла» и кульминация налётов Люфтваффе на базы RAF. Итальянские войска занимают Британское Сомали; Французская Экваториальная Африка переходит на сторону де Голля.' },
    { month: '1940-09', label: 'Сентябрь 1940', phaseTag: 'Битва за Британию и Северная Африка', summary: 'Провал планов высадки вермахта в Британии («Морской лев»). Италия вторгается в Египет; Япония вводит войска в северный Индокитай и подписывает Тройственный пакт.' },
    { month: '1940-10', label: 'Октябрь 1940', phaseTag: 'Вторжение в Грецию', summary: '28 октября Италия нападает на Грецию, но встречает упорное сопротивление в горах Эпира. Бомбардировки Лондона переходят в ночной «Блиц».' },
    { month: '1940-11', label: 'Ноябрь 1940', phaseTag: 'Расширение блока Оси', summary: 'Греческие войска отбрасывают итальянцев в Албанию; британская авиация наносит удар по Таранто. Венгрия, Румыния и Словакия присоединяются к Тройственному пакту.' },
    { month: '1940-12', label: 'Декабрь 1940', phaseTag: 'Операция «Компас»', summary: 'Британские войска генерала О’Коннора громят итальянскую 10-ю армию при Сиди-Баррани и наступают в Ливию. Гитлер утверждает директиву «Барбаросса».' },
    { month: '1941-01', label: 'Январь 1941', phaseTag: 'Разгром итальянцев в Киренаике', summary: 'Союзники берут Бардию и Тобрук, продвигаясь по побережью Ливии. Британское наступление начинается в Восточной Африке (Эритрея и Эфиопия).' },
    { month: '1941-02', label: 'Февраль 1941', phaseTag: 'Прибытие Африканского корпуса', summary: 'Разгром остатков итальянской 10-й армии при Беда-Фомме. В Триполи высаживается немецкий Африканский корпус Эрвина Роммеля.' },
    { month: '1941-03', label: 'Март 1941', phaseTag: 'Матапан и Восточная Африка', summary: 'Болгария присоединяется к Оси; США принимают закон о ленд-лизе. Ройял Нэви громит итальянский флот у мыса Матапан; союзники отвоёвывают Британское Сомали.' },
    { month: '1941-04', label: 'Апрель 1941', phaseTag: 'Балканская кампания', summary: '6 апреля вермахт вторгается в Югославию и Грецию. Роммель оттесняет британцев к границе Египта и осаждает Тобрук; падение Асмэры в Эритрее.' },
    { month: '1941-05', label: 'Май 1941', phaseTag: 'Крит и гибель «Бисмарка»', summary: 'Немецкий воздушный десант захватывает Крит. В Атлантике потоплен линкор «Бисмарк». Британцы восстанавливают контроль над Ираком и освобождают Эфиопию.' },
    { month: '1941-06', label: 'Июнь 1941', phaseTag: 'Начало Великой Отечественной войны', summary: '22 июня Германия и её союзники вторгаются в СССР (операция «Барбаросса»). Стремительное продвижение в Прибалтике, Белоруссии (Минск) и на Украине.' },
    { month: '1941-07', label: 'Июль 1941', phaseTag: 'Смоленское сражение', summary: 'Упорные бои под Смоленском задерживают группу армий «Центр». На Украине разворачивается битва за Киев; в Прибалтике бои идут на подступах к Ленинграду.' },
    { month: '1941-08', label: 'Август 1941', phaseTag: 'Оборона Ленинграда и Киева', summary: 'Советско-британский ввод войск в Иран открывает южный коридор ленд-лиза. Под Смоленском советские войска контратакуют под Ельней; немцы выходят к Днепру и Новгороду.' },
    { month: '1941-09', label: 'Сентябрь 1941', phaseTag: 'Киев, блокада Ленинграда, подступы к Москве', summary: 'Немецкие войска замыкают сухопутную блокаду Ленинграда. Крупное окружение советских армий под Киевом. 30 сентября начинается наступление на Москву («Тайфун»).' },
    { month: '1941-10', label: 'Октябрь 1941', phaseTag: 'Битва за Москву: прорыв к столице', summary: 'Окружения под Вязьмой и Брянском, падение Калинина, Калуги и Харькова. 20 октября в Москве введено осадное положение; героическая оборона на Можайской линии.' },
    { month: '1941-11', label: 'Ноябрь 1941', phaseTag: 'Кризис под Москвой и Тобрук', summary: 'Парад 7 ноября на Красной площади. Немцы подходят к каналу Москва—Волга, но остановлены под Тулой и на северном фланге. Британская операция «Крусейдер» в Ливии.' },
    { month: '1941-12', label: 'Декабрь 1941', phaseTag: 'Контрнаступление под Москвой и Пёрл-Харбор', summary: '5–6 декабря Красная армия переходит в контрнаступление и отбрасывает вермахт от Москвы. 7 декабря Япония атакует Пёрл-Харбор — война становится по-настоящему глобальной.' },
    { month: '1942-01', label: 'Январь 1942', phaseTag: 'Общее наступление под Москвой и Азия', summary: 'Советские войска наступают под Москвой и Ржевом. На Тихом океане Япония занимает Манилу, Куала-Лумпур и высаживается в Рабауле; победа Китая при Чанше.' },
    { month: '1942-02', label: 'Февраль 1942', phaseTag: 'Падение Сингапура', summary: '15 февраля падает британская крепость Сингапур. Сражение в Яванском море открывает Японии путь к Голландской Ост-Индии.' },
    { month: '1942-03', label: 'Март 1942', phaseTag: 'Завоевание Ост-Индии и Бирмы', summary: 'Капитуляция союзников на Яве, падение Рангуна в Бирме. На Восточном фронте стабилизация на ржевско-вяземском выступе и под Ленинградом.' },
    { month: '1942-04', label: 'Апрель 1942', phaseTag: 'Рейд Дулиттла и Бирма', summary: 'Американские бомбардировщики B-25 совершают символический налёт на Токио. Япония завершает разгром союзников на Батаане и в центральной Бирме.' },
    { month: '1942-05', label: 'Май 1942', phaseTag: 'Коралловое море и Харьков', summary: 'Первое в истории сражение авианосцев в Коралловом море срывает высадку японцев в Порт-Морсби. На Восточном фронте неудача советского наступления под Харьковом и в Крыму.' },
    { month: '1942-06', label: 'Июнь 1942', phaseTag: 'Битва за Мидуэй и Газала', summary: '4–7 июня флот США топит 4 японских авианосца у атолла Мидуэй — перелом на Тихом океане. В Африке Роммель берёт Тобрук; на юге СССР начинается летнее наступление вермахта.' },
    { month: '1942-07', label: 'Июль 1942', phaseTag: 'Прорыв к Сталинграду и Кавказу', summary: 'Падение Севастополя и Ростова. Немецкая группа армий «Б» прорывается в излучину Дона к Сталинграду, группа «А» идёт на Кавказ. В Египте фронт остановлен у Эль-Аламейна.' },
    { month: '1942-08', label: 'Август 1942', phaseTag: 'Сталинград и Гуадалканал', summary: 'Немецкие части выходят к Волге севернее Сталинграда и на перевалы Кавказа. 7 августа американская морская пехота высаживается на Гуадалканале (Соломоновы о-ва).' },
    { month: '1942-09', label: 'Сентябрь 1942', phaseTag: 'Уличные бои в Сталинграде', summary: 'Ожесточённые бои за Мамаев курган, вокзал и заводы Сталинграда. Упорная борьба в проливе Слот и на Хендерсон-Филд на Гуадалканале.' },
    { month: '1942-10', label: 'Октябрь 1942', phaseTag: 'Эль-Аламейн и штурм заводов', summary: '23 октября 8-я британская армия Монтгомери начинает решающее наступление при Эль-Аламейне. В Сталинграде 62-я армия Чуйкова удерживает берег Волги.' },
    { month: '1942-11', label: 'Ноябрь 1942', phaseTag: 'Операция «Уран» и «Факел»', summary: '8 ноября союзники высаживаются в Марокко и Алжире; немцы оккупируют зону Виши. 19 ноября Красная армия начинает операцию «Уран» и окружает 6-ю армию под Сталинградом.' },
    { month: '1942-12', label: 'Декабрь 1942', phaseTag: 'Разгром «Зимней грозы» и Средний Дон', summary: 'Отражение попытки Манштейна деблокировать Сталинград, операция «Малый Сатурн» и освобождение Котельниково. Союзники наступают в Тунисе и Ливии.' },
    { month: '1943-01', label: 'Январь 1943', phaseTag: 'Операция «Кольцо» и прорыв блокады Ленинграда', summary: '18 января прорыв блокады Ленинграда («Искра»). Освобождение Воронежа, Кавказа и Триполи. 31 января Паулюс сдаётся в южном котле Сталинграда.' },
    { month: '1943-02', label: 'Февраль 1943', phaseTag: 'Победа под Сталинградом и Гуадалканал', summary: '2 февраля капитуляция остатков 6-й армии в Сталинграде. Японцы эвакуируются с Гуадалканала. Контрудар Манштейна под Харьковом в конце месяца.' },
    { month: '1943-03', label: 'Март 1943', phaseTag: 'Ликвидация Ржевского выступа и Атлантика', summary: 'Стабилизация фронта на линии Северский Донец — Курский выступ. Пик Битвы за Атлантику: критические бои за конвои SC-122 и HX-229.' },
    { month: '1943-04', label: 'Апрель 1943', phaseTag: 'Подготовка летней кампании', summary: 'Весенняя распутица на Восточном фронте. В Тунисе союзники сжимают кольцо вокруг группы армий «Африка». В Тихом океане ликвидирован адмирал Ямамото.' },
    { month: '1943-05', label: 'Май 1943', phaseTag: 'Капитуляция в Тунисе и перелом в Атлантике', summary: '13 мая капитуляция итало-немецких войск в Тунисе — Африка полностью очищена. «Чёрный май» для кригсмарине: Дёниц отзывает подлодки из Северной Атлантики.' },
    { month: '1943-06', label: 'Июнь 1943', phaseTag: 'Затишье перед Курском и Сицилией', summary: 'Обе стороны концентрируют бронетанковые резервы на Курской дуге. Союзная авиация и флот готовят высадку на Сицилию; в Тихом океане бои за Нью-Джорджию.' },
    { month: '1943-07', label: 'Июль 1943', phaseTag: 'Курская дуга и высадка на Сицилии', summary: '5 июля начинается битва на Курской дуге (сражение под Прохоровкой 12 июля). 10 июля союзники высаживаются на Сицилии; 25 июля падение режима Муссолини.' },
    { month: '1943-08', label: 'Август 1943', phaseTag: 'Освобождение Орла, Белгорода и Харькова', summary: 'Победа Красной армии на Курской дуге, освобождение Орла, Белгорода и Харькова, начало битвы за Днепр. Союзники завершают взятие Сицилии.' },
    { month: '1943-09', label: 'Сентябрь 1943', phaseTag: 'Выход к Днепру и перемирие Италии', summary: '8 сентября капитуляция Италии; немцы занимают север и центр страны (ИСР). Советские армии форсируют Днепр; освобождены Новороссийск и Смоленск.' },
    { month: '1943-10', label: 'Октябрь 1943', phaseTag: 'Битва за Днепр', summary: 'Ожесточённые бои за плацдармы на правом берегу Днепра и прорыв линии «Вотан» к Мелитополю. В Италии фронт стабилизируется у линии Густава.' },
    { month: '1943-11', label: 'Ноябрь 1943', phaseTag: 'Освобождение Киева и битва за Тараву', summary: '6 ноября освобождён Киев. Десанты США на Бугенвиле и кровавый штурм атолла Тарава (о-ва Гилберта) открывают наступление через Центральный Тихий океан.' },
    { month: '1943-12', label: 'Декабрь 1943', phaseTag: 'Правобережная Украина', summary: 'Начало Днепровско-Карпатской стратегической наступательной операции (Житомирско-Бердичевская). На Тихом океане бои на Новой Британии.' },
    { month: '1944-01', label: 'Январь 1944', phaseTag: 'Полное снятие блокады Ленинграда и Анцио', summary: '27 января полностью снята блокада Ленинграда. На Украине окружение немецкой группировки у Корсуня. Союзники высаживаются под Анцио и штурмуют Монте-Кассино.' },
    { month: '1944-02', label: 'Февраль 1944', phaseTag: 'Корсунь-Шевченковский и Маршалловы о-ва', summary: 'Ликвидация корсуньского котла. США берут Кваджалейн и Эниветок на Маршалловых островах, мощный удар по базе Трук.' },
    { month: '1944-03', label: 'Март 1944', phaseTag: 'Выход к Пруту и битва при Импхале', summary: '«Удар десяти фронтов» на Правобережной Украине: освобождены Херсон, Винница, Черновцы; Красная армия выходит на границу Румынии. Японское наступление в Индии у Импхала.' },
    { month: '1944-04', label: 'Апрель 1944', phaseTag: 'Освобождение Одессы и операция «Ити-Го»', summary: 'Освобождение Одессы и прорыв в Крым. В Китае Япония начинает крупнейшее сухопутное наступление «Ити-Го». Союзники высаживаются в Холландии (Новая Гвинея).' },
    { month: '1944-05', label: 'Май 1944', phaseTag: 'Освобождение Крыма и прорыв под Кассино', summary: '9 мая освобождён Севастополь. В Италии союзники прорывают линию Густава при Монте-Кассино и соединяются с плацдармом Анцио.' },
    { month: '1944-06', label: 'Июнь 1944', phaseTag: 'День «Д», «Багратион» и Марианские о-ва', summary: '6 июня высадка союзников в Нормандии («Оверлорд»). 4 июня взят Рим. 15 июня высадка на Сайпане и разгром японского авианосного флота в Филиппинском море. 23 июня старт операции «Багратион».' },
    { month: '1944-07', label: 'Июль 1944', phaseTag: 'Разгром группы армий «Центр» и Сен-Ло', summary: 'Освобождение Минска, Вильнюса, Львова; выход Красной армии к Висле. В Нормандии операция «Кобра» прорывает немецкий фронт. Взятие Сайпана и Гуама.' },
    { month: '1944-08', label: 'Август 1944', phaseTag: 'Париж, Ясско-Кишинёвский котёл', summary: 'Фалезский котёл, высадка в Провансе и освобождение Парижа (25 августа). В Ясско-Кишинёвской операции разгромлена группа армий «Южная Украина»; Румыния выходит из Оси.' },
    { month: '1944-09', label: 'Сентябрь 1944', phaseTag: 'Рывок к Рейну и выход Болгарии и Финляндии', summary: 'Освобождение Бельгии, провал воздушно-десантной операции «Маркет Гарден» в Арнеме. Финляндия и Болгария подписывают перемирие с СССР; прорыв в Прибалтике.' },
    { month: '1944-10', label: 'Октябрь 1944', phaseTag: 'Белград, Рига и залив Лейте', summary: 'Освобождение Риги, Петсамо и Белграда; бои в Венгрии. В Тихом океане высадка США на о. Лейте и крупнейшее морское сражение в истории — разгром Императорского флота.' },
    { month: '1944-11', label: 'Ноябрь 1944', phaseTag: 'Битва в Хюртгенвальде и Будапешт', summary: 'Советские войска штурмуют подступы к Будапешту и очищают Моонзундский архипелаг. На Западе тяжёлые бои в Эльзасе, Лотарингии и Хюртгенском лесу.' },
    { month: '1944-12', label: 'Декабрь 1944', phaseTag: 'Арденны и окружение Будапешта', summary: '16 декабря последнее крупное контрнаступление вермахта на Западе (битва в Арденнах). Окружение немецко-венгерской группировки в Будапеште.' },
    { month: '1945-01', label: 'Январь 1945', phaseTag: 'Висло-Одерская операция и Арденны', summary: '12 января старт Висло-Одерской операции: освобождена Варшава, Красная армия выходит к Одеру и Восточной Пруссии. На Западе ликвидирован Арденнский выступ; высадка на Лусоне.' },
    { month: '1945-02', label: 'Февраль 1945', phaseTag: 'Ялта, Будапешт и Иводзима', summary: 'Ялтинская конференция. Падение Будапешта (13 февраля), бои в Померании и Силезии. 19 февраля высадка морской пехоты США на Иводзиме.' },
    { month: '1945-03', label: 'Март 1945', phaseTag: 'Переправа через Рейн и освобождение Манилы', summary: 'Союзники захватывают мост в Ремагене и форсируют Рейн, окружая Рур. Завершение взятия Иводзимы и Манилы; Красная армия отражает контрудар у Балатона.' },
    { month: '1945-04', label: 'Апрель 1945', phaseTag: 'Битва за Берлин, Эльба и Окинава', summary: '1 апреля высадка США на Окинаве. Взятие Кёнигсберга и Вены. 16 апреля начало Берлинской операции; 25 апреля встреча на Эльбе у Торгау; 30 апреля самоубийство Гитлера.' },
    { month: '1945-05', label: 'Май 1945', phaseTag: 'Победа в Европе', summary: '2 мая падение Берлина. 7–8 мая подписание акта о безоговорочной капитуляции Германии (9 мая в СССР — День Победы). Освобождение Праги и Рангуна; тяжёлые бои на Окинаве.' },
    { month: '1945-06', label: 'Июнь 1945', phaseTag: 'Окончание битвы за Окинаву', summary: '22 июня завершается кровопролитная битва за Окинаву. В Европе начинается управление оккупированной Германией и подготовка Потсдамской конференции.' },
    { month: '1945-07', label: 'Июль 1945', phaseTag: 'Потсдам и морская блокада Японии', summary: 'Потсдамская конференция (17 июля — 2 августа) принимает Потсдамскую декларацию. Союзная авиация и флот наносят удары по метрополии Японии; испытание ядерной бомбы в США.' },
    { month: '1945-08', label: 'Август 1945', phaseTag: 'Маньчжурская операция и атомные бомбардировки', summary: '6 и 9 августа атомные бомбардировки Хиросимы и Нагасаки. 8 августа СССР объявляет войну Японии и громит Квантунскую армию в Маньчжурии. 15 августа заявление о капитуляции Японии.' },
    { month: '1945-09', label: 'Сентябрь 1945', phaseTag: 'Окончание Второй мировой войны', summary: '2 сентября 1945 года на борту линкора «Миссури» подписан Акт о капитуляции Японии. Вторая мировая война официально завершена.' }
  ];

  var EVENT_CATEGORY_META = {
    alliance: { id: 'alliance', label: 'Союзы и блоки', shortLabel: 'Союзы' },
    diplomacy: { id: 'diplomacy', label: 'Дипломатия и договоры', shortLabel: 'Дипломатия' },
    politics: { id: 'politics', label: 'Политика и власть', shortLabel: 'Политика' },
    economy: { id: 'economy', label: 'Экономика и тыл', shortLabel: 'Экономика и тыл' },
    society: { id: 'society', label: 'Общество и наука', shortLabel: 'Общество и наука' }
  };

  // Non-military monthly events: alliances, side switches, treaties, conferences, home front, politics & science
  var NON_MILITARY_EVENTS = {
    '1939-09': [
      { date: '3–10 сентября', category: 'alliance', title: 'Британское Содружество и Франция вступают в войну', detail: '3 сентября войну Германии объявляют Великобритания, Франция, Австралия и Новая Зеландия; 6 сентября — ЮАС, 10 сентября — Канада.', regionIds: ['united_kingdom', 'france_north', 'canada', 'australia'] },
      { date: '5 сентября', category: 'diplomacy', title: 'Декларация нейтралитета США', detail: 'Президент Рузвельт официально объявляет нейтралитет США и вводит эмбарго на экспорт вооружений воюющим государствам.', regionIds: ['united_states'] },
      { date: '28 сентября', category: 'diplomacy', title: 'Договор о дружбе и границе между СССР и Германией', detail: 'В Москве подписан договор, закрепивший линию разграничения интересов в Восточной Европе после разгрома Польши.', regionIds: ['ussr', 'germany'] }
    ],
    '1939-10': [
      { date: '28 сент. — 10 окт.', category: 'diplomacy', title: 'Пакты о взаимопомощи СССР с Прибалтикой', detail: 'Эстония, Латвия и Литва подписывают с Москвой договоры о размещении советских военных баз на своей территории.', regionIds: ['estonia', 'latvia', 'lithuania'] },
      { date: '11 октября', category: 'society', title: 'Письмо Эйнштейна — Сциларда передано Рузвельту', detail: 'Предупреждение физиков о возможности создания атомной бомбы в Германии запускает первые американские ядерные исследования.', regionIds: ['united_states'] },
      { date: '19 октября', category: 'alliance', title: 'Англо-франко-турецкий договор о взаимопомощи', detail: 'Анкара подписывает союзный договор с Лондоном и Парижем, однако сохраняет фактический нейтралитет в войне.', regionIds: ['turkey'] }
    ],
    '1939-11': [
      { date: '4 ноября', category: 'economy', title: 'В США принят принцип «Плати и вези» (Cash and Carry)', detail: 'Новый Закон о нейтралитете отменяет эмбарго на оружие, позволяя Союзникам закупать вооружения в США за наличный расчёт и вывозить на своих судах.', regionIds: ['united_states'] },
      { date: '8 ноября', category: 'politics', title: 'Покушение Георга Эльзера на Гитлера в Мюнхене', detail: 'В пивной «Бюргербройкеллер» срабатывает заложенная одиночкой бомба — Гитлер покидает зал за 13 минут до взрыва.', regionIds: ['germany'] },
      { date: '29 ноября', category: 'diplomacy', title: 'Разрыв советско-финляндских дипотношений', detail: 'После провала переговоров об обмене территориями и базах Москва разрывает отношения с Хельсинки накануне Зимней войны.', regionIds: ['finland', 'ussr'] }
    ],
    '1939-12': [
      { date: '14 декабря', category: 'diplomacy', title: 'Исключение СССР из Лиги Наций', detail: 'Ассамблея Лиги Наций в Женеве исключает Советский Союз из организации в связи с началом войны против Финляндии.', regionIds: ['ussr', 'finland'] },
      { date: '17 декабря', category: 'alliance', title: 'План воздушной подготовки Британского Содружества', detail: 'Великобритания, Канада, Австралия и Новая Зеландия подписывают соглашение о масштабной подготовке лётных экипажей в тылу доминионов.', regionIds: ['canada', 'united_kingdom'] }
    ],
    '1940-01': [
      { date: '8 января', category: 'economy', title: 'Введение продовольственных карточек в Великобритании', detail: 'Британское правительство начинает нормирование бекона, сливочного масла и сахара на фоне морской блокады.', regionIds: ['united_kingdom'] },
      { date: '26 января', category: 'diplomacy', title: 'Истечение американо-японского торгового договора', detail: 'США отказываются продлевать торговый договор 1911 года с Токио, открывая путь к экономическим санкциям против Японии.', regionIds: ['united_states', 'japan'] }
    ],
    '1940-02': [
      { date: '11 февраля', category: 'economy', title: 'Хозяйственное соглашение между СССР и Германией', detail: 'Москва и Берлин подписывают крупный торговый договор: поставки советского зерна, нефти и сырья в обмен на станки и недостроенный крейсер «Лютцов».', regionIds: ['ussr', 'germany'] },
      { date: '16 февраля', category: 'diplomacy', title: 'Инцидент с судном «Альтмарк» в норвежских водах', detail: 'Захват британцами немецкого транспорта с пленными в территориальных водах Норвегии обостряет кризис вокруг скандинавского нейтралитета.', regionIds: ['norway', 'united_kingdom'] },
      { date: '25 февраля', category: 'diplomacy', title: 'Мирная миссия Самнера Уэллеса в Европу', detail: 'Заместитель госсекретаря США посещает Рим, Берлин, Париж и Лондон для зондажа возможностей мирного урегулирования; миссия заканчивается безрезультатно.', regionIds: ['united_states'] }
    ],
    '1940-03': [
      { date: '12 марта', category: 'diplomacy', title: 'Московский мирный договор завершает Зимнюю войну', detail: 'СССР и Финляндия подписывают мир: к СССР отходят Карельский перешеек с Выборгом и ряд приграничных районов, а полуостров Ханко передаётся в аренду.', regionIds: ['finland', 'ussr'] },
      { date: '21–28 марта', category: 'politics', title: 'Смена кабинета во Франции и отказ от сепаратного мира', detail: 'Поль Рейно сменяет Эдуара Даладье на посту премьера; 28 марта Париж и Лондон подписывают обязательство не заключать сепаратный мир с Германией.', regionIds: ['france_north', 'united_kingdom'] },
      { date: '30 марта', category: 'politics', title: 'Создание марионеточного правительства Ван Цзинвэя', detail: 'Япония провозглашает в Нанкине коллаборационистское «Национальное правительство Китая» в противовес Чан Кайши в Чунцине.', regionIds: ['china', 'japan'] }
    ],
    '1940-04': [
      { date: '9 апреля', category: 'alliance', title: 'Гренландия переходит под защиту Союзников', detail: 'После оккупации Дании местные власти Гренландии разрывают связь с Копенгагеном и ориентируются на США и Союзников, обеспечивая защиту арктических баз и криолитовых рудников.', regionIds: ['greenland', 'denmark'] },
      { date: '9 апреля', category: 'politics', title: 'Режим «протектората» в оккупированной Дании', detail: 'Датский король и правительство капитулируют в первый день вторжения, временно сохранив гражданскую администрацию под контролем Берлина.', regionIds: ['denmark'] },
      { date: 'апрель', category: 'politics', title: 'Начало Катынского расстрела в СССР', detail: 'Органы НКВД приступают к массовому расстрелу интернированных польских офицеров и служащих (позже станет причиной разрыва с польским правительством в изгнании).', regionIds: ['ussr', 'poland_east'] }
    ],
    '1940-05': [
      { date: '10 мая', category: 'politics', title: 'Уинстон Черчилль становится премьер-министром Великобритании', detail: 'Невилл Чемберлен уходит в отставку; Черчилль формирует коалиционный кабинет национального единства с установкой на войну до победы.', regionIds: ['united_kingdom'] },
      { date: '10 мая', category: 'alliance', title: 'Исландия переходит в лагерь Союзников', detail: 'Британские части высаживаются в нейтральной Исландии (операция «Форк»), предотвращая создание там немецких баз подлодок и авиации.', regionIds: ['iceland'] },
      { date: '13–15 мая', category: 'alliance', title: 'Эмигрантские правительства Бенилюкса и их колонии остаются с Союзниками', detail: 'Королева Нидерландов и правительства Бельгии и Люксембурга перебираются в Лондон; Голландская Ост-Индия, Суринам и Бельгийское Конго вступают в войну на стороне Союзников.', regionIds: ['netherlands', 'dutch_east_indies', 'belgian_congo'] }
    ],
    '1940-06': [
      { date: '10 июня', category: 'alliance', title: 'Италия официально вступает в войну на стороне «Оси»', detail: 'Муссолини объявляет войну Франции и Великобритании, расширяя конфликт на Средиземноморье и Африку.', regionIds: ['italy_north', 'italy_south'] },
      { date: '18–22 июня', category: 'politics', title: 'Обращение де Голля и Компьенское перемирие (Виши)', detail: '18 июня Шарль де Голль призывает по BBC к сопротивлению («Свободная Франция»). 22 июня маршал Петен подписывает перемирие — юг и колонии переходят под власть Виши.', regionIds: ['france_vichy', 'france_north'] },
      { date: '15–28 июня', category: 'diplomacy', title: 'Присоединение Прибалтики и Бессарабии к СССР', detail: 'После советских ультиматумов и ввода войск Эстония, Латвия и Литва включаются в состав СССР, а Румыния уступает Бессарабию и Северную Буковину.', regionIds: ['estonia', 'latvia', 'lithuania', 'romania'] },
      { date: '26 июня', category: 'economy', title: 'Переход СССР на 8-часовой рабочий день', detail: 'Указом Президиума ВС СССР вводятся 8-часовой рабочий день, 7-дневная рабочая неделя и запрет самовольного ухода с предприятий для ускорения оборонного производства.', regionIds: ['ussr'] }
    ],
    '1940-07': [
      { date: '10 июля', category: 'politics', title: 'Учреждение режима Виши во Франции', detail: 'Национальное собрание передаёт маршалу Филиппу Петену полные законодательные и исполнительные полномочия — Третья республика упразднена.', regionIds: ['france_vichy'] },
      { date: '19–26 июля', category: 'economy', title: 'Закон о «флоте двух океанов» и санкции США против Японии', detail: 'Рузвельт подписывает крупнейшую судостроительную программу США и ограничивает экспорт авиационного топлива и металлолома в Японию.', regionIds: ['united_states', 'japan'] },
      { date: '21–30 июля', category: 'diplomacy', title: 'Гаванская конференция американских республик', detail: 'Страны Западного полушария договариваются о совместной защите и недопущении перехода европейских колоний в Америке под контроль «Оси».', regionIds: ['cuba', 'united_states'] }
    ],
    '1940-08': [
      { date: '26–29 августа', category: 'alliance', title: 'Французская Экваториальная Африка переходит к «Свободной Франции»', detail: 'Чад, Камерун, Конго и тихоокеанская Новая Каледония отказываются подчиняться Виши и присоединяются к движению Шарля де Голля.', regionIds: ['french_equatorial_africa', 'french_cameroons'] },
      { date: '18 августа', category: 'alliance', title: 'Огденсбургское соглашение США и Канады', detail: 'Рузвельт и премьер Канады Макензи Кинг учреждают Постоянный совместный совет по обороне Северной Америки.', regionIds: ['canada', 'united_states'] },
      { date: '30 августа', category: 'diplomacy', title: 'Второй Венский арбитраж', detail: 'Под диктатом Германии и Италии Румыния вынуждена передать Северную Трансильванию Венгрии, что сближает обе страны с Берлином.', regionIds: ['hungary', 'romania'] }
    ],
    '1940-09': [
      { date: '27 сентября', category: 'alliance', title: 'Подписан Тройственный пакт (Берлин — Рим — Токио)', detail: 'Германия, Италия и Япония оформляют военный и политический союз, разграничивая сферы влияния в Европе и Азии и закрепляя ядро блока «Оси».', regionIds: ['germany', 'italy_north', 'japan'] },
      { date: '2 сентября', category: 'diplomacy', title: 'Сделка «эсминцы в обмен на базы» (США — Великобритания)', detail: 'Вашингтон передаёт Королевскому флоту 50 эсминцев в обмен на 99-летнюю аренду баз в Атлантике и Карибском бассейне.', regionIds: ['united_states', 'united_kingdom'] },
      { date: '6–7 сентября', category: 'politics', title: 'Крайовский договор и приход Антонеску к власти в Румынии', detail: 'Румыния уступает Южную Добруджу Болгарии; король Кароль II отрекается от престола, и фактическим правителем становится маршал Ион Антонеску.', regionIds: ['romania', 'bulgaria'] },
      { date: '16–22 сентября', category: 'economy', title: 'Первый мирный призыв в США и соглашение по Индокитаю', detail: 'В США принят закон о воинском призыве (Selective Service Act); 22 сентября Виши под давлением Токио разрешает ввод японских войск в северный Индокитай.', regionIds: ['united_states', 'french_indochina'] }
    ],
    '1940-10': [
      { date: '28 октября', category: 'alliance', title: 'Греция отвергает ультиматум Италии и вступает в войну с Союзниками', detail: 'Премьер Иоаннис Метаксас отвечает отказом («День Охи») на требование пропустить итальянские войска; Греция получает поддержку Великобритании.', regionIds: ['greece'] },
      { date: '23–24 октября', category: 'diplomacy', title: 'Встречи Гитлера с Франко в Андае и Петеном в Монтуаре', detail: 'Испания уклоняется от прямого вступления в войну, выдвигая невыполнимые условия; Петен подтверждает курс режима Виши на сотрудничество с Рейхом.', regionIds: ['spain', 'france_vichy'] },
      { date: '12 октября', category: 'society', title: 'Объявлено создание Варшавского гетто', detail: 'Немецкие оккупационные власти приступают к принудительной изоляции еврейского населения Варшавы и пригородов.', regionIds: ['poland_west'] }
    ],
    '1940-11': [
      { date: '20–24 ноября', category: 'alliance', title: 'Венгрия, Румыния и Словакия присоединяются к Тройственному пакту', detail: 'Венгрия (20 ноября), Румыния (23 ноября) и Словакия (24 ноября) официально вступают в блок «Оси», обеспечивая Германии тыл и нефтяные ресурсы в Восточной Европе.', regionIds: ['hungary', 'romania', 'slovakia'] },
      { date: '12–13 ноября', category: 'diplomacy', title: 'Визит В. М. Молотова в Берлин', detail: 'Переговоры СССР и Германии о разделе сфер влияния и возможном присоединении к пакту заходят в тупик из-за противоречий на Балканах и в Финляндии.', regionIds: ['ussr', 'germany'] },
      { date: '5 ноября', category: 'politics', title: 'Переизбрание Франклина Рузвельта на третий срок', detail: 'Рузвельт побеждает на выборах президента США в третий раз подряд, сохраняя курс на постепенное наращивание помощи противникам «Оси».', regionIds: ['united_states'] }
    ],
    '1940-12': [
      { date: '18 декабря', category: 'politics', title: 'Утверждение директивы № 21 (план «Барбаросса»)', detail: 'Гитлер подписывает секретную директиву о подготовке к весне 1941 года молниеносной войны против Советского Союза.', regionIds: ['germany'] },
      { date: '29 декабря', category: 'economy', title: 'Речь Рузвельта об «Арсенале демократии»', detail: 'В радиообращении президент США призывает превратить американскую промышленность в главную производственную базу для снабжения стран, сражающихся против «Оси».', regionIds: ['united_states'] }
    ],
    '1941-01': [
      { date: '29 января', category: 'diplomacy', title: 'Секретные англо-американские переговоры ABC-1', detail: 'Штабы США и Великобритании в Вашингтоне начинают согласование совместной стратегии, утверждая приоритет разгрома Германии («Сначала Европа»).', regionIds: ['united_states', 'united_kingdom'] },
      { date: '21–23 января', category: 'politics', title: 'Подавление мятежа «Железной гвардии» в Румынии', detail: 'Ион Антонеску при поддержке Берлина подавляет выступление ультраправых легионеров и консолидирует военную диктатуру в интересах союза с Рейхом.', regionIds: ['romania'] }
    ],
    '1941-02': [
      { date: '17 февраля', category: 'diplomacy', title: 'Болгаро-турецкая декларация о ненападении', detail: 'Соглашение о нейтралитете между Софией и Анкарой снимает угрозу с южного фланга и ускоряет присоединение Болгарии к «Оси».', regionIds: ['bulgaria', 'turkey'] },
      { date: '8 февраля', category: 'economy', title: 'Палата представителей США одобряет законопроект о ленд-лизе', detail: 'Нижняя палата Конгресса голосует за программу передачи вооружений и сырья Союзникам в кредит и аренду.', regionIds: ['united_states'] }
    ],
    '1941-03': [
      { date: '1 марта', category: 'alliance', title: 'Болгария присоединяется к Тройственному пакту («Оси»)', detail: 'В Вене София подписывает протокол о вступлении в блок «Оси» и пропускает немецкие войска на свою территорию к греческой границе.', regionIds: ['bulgaria'] },
      { date: '11 марта', category: 'economy', title: 'Принят Закон о ленд-лизе в США', detail: 'Президент Рузвельт подписывает закон, открывающий многомиллиардные поставки техники, боеприпасов и продовольствия Великобритании, а затем СССР и другим Союзникам.', regionIds: ['united_states'] },
      { date: '25–27 марта', category: 'politics', title: 'Переворот в Югославии после подписания Тройственного пакта', detail: '25 марта правительство Югославии подписывает пакт с «Осью», но 27 марта военный переворот в Белграде свергает регента Павла, что провоцирует решение Гитлера о вторжении.', regionIds: ['yugoslavia'] }
    ],
    '1941-04': [
      { date: '13 апреля', category: 'diplomacy', title: 'Подписан Советско-японский пакт о нейтралитете', detail: 'В Москве В. М. Молотов и Ёсукэ Мацуока подписывают пятилетний пакт, снимающий угрозу немедленной войны на два фронта для обеих держав.', regionIds: ['ussr', 'japan'] },
      { date: '9 апреля', category: 'alliance', title: 'Американо-датское соглашение об обороне Гренландии', detail: 'Посланник Дании в Вашингтоне подписывает соглашение о размещении американских аэродромов и метеостанций в Гренландии.', regionIds: ['greenland', 'united_states'] },
      { date: '1–10 апреля', category: 'politics', title: 'Прогерманский переворот в Ираке и создание режима усташей в Хорватии', detail: '1 апреля в Багдаде власть захватывает проосевое правительство Рашида Али; 10 апреля на обломках Югославии провозглашено марионеточное Независимое государство Хорватия.', regionIds: ['iraq', 'yugoslavia'] }
    ],
    '1941-05': [
      { date: '6 мая', category: 'politics', title: 'И. В. Сталин возглавляет правительство СССР', detail: 'Сталин официально назначается Председателем Совета народных комиссаров СССР, совмещая высшую партийную и государственную власть.', regionIds: ['ussr'] },
      { date: '10 мая', category: 'diplomacy', title: 'Тайный перелёт Рудольфа Гесса в Шотландию', detail: 'Заместитель Гитлера в одиночку перелетает в Великобританию с попыткой договориться о сепаратном мире и немедленно помещается под арест.', regionIds: ['united_kingdom', 'germany'] },
      { date: '5–31 мая', category: 'society', title: 'Возвращение императора Эфиопии, перемирие в Ираке и захват «Энигмы»', detail: 'Хайле Селассие возвращается в Аддис-Абебу (5.05); Ирак возвращается в лагерь Союзников (31.05); 9 мая британцы захватывают шифр-книги «Энигмы» с подлодки U-110.', regionIds: ['ethiopia_italy', 'iraq'] }
    ],
    '1941-06': [
      { date: '22–24 июня', category: 'alliance', title: 'СССР входит в Антигитлеровскую коалицию', detail: 'После нападения Германии Черчилль (22 июня) и Рузвельт (24 июня) заявляют о безоговорочной поддержке СССР; Монголия оказывает прямую экономическую помощь Красной армии.', regionIds: ['ussr', 'mongolia', 'united_kingdom'] },
      { date: '22–27 июня', category: 'alliance', title: 'Финляндия, Румыния, Италия, Словакия и Венгрия вступают в войну против СССР', detail: 'Союзники Германии объявляют войну Москве; 25 июня парламент Финляндии констатирует состояние войны с СССР (Война-продолжение).', regionIds: ['finland', 'romania', 'hungary', 'slovakia'] },
      { date: '24–30 июня', category: 'economy', title: 'Создание ГКО и начало великой эвакуации промышленности на восток', detail: 'В СССР учреждены Совет по эвакуации (24.06 — переброска свыше 1 500 заводов на Урал и в Сибирь) и Государственный комитет обороны (30.06).', regionIds: ['ussr'] }
    ],
    '1941-07': [
      { date: '12 июля', category: 'alliance', title: 'Англо-советское соглашение о совместных действиях', detail: 'В Москве подписан первый союзный договор СССР и Великобритании о взаимопомощи и отказе от сепаратных переговоров с Германией.', regionIds: ['ussr', 'united_kingdom'] },
      { date: '26 июля', category: 'economy', title: 'США, Британия и Нидерланды вводят нефтяное эмбарго против Японии', detail: 'В ответ на занятие южного Индокитая заморожены японские активы и прекращены поставки нефти, что подталкивает Токио к решению о войне на Тихом океане.', regionIds: ['japan', 'united_states', 'dutch_east_indies'] },
      { date: '30 июля', category: 'diplomacy', title: 'Соглашение Сикорского — Майского', detail: 'Восстановлены дипломатические отношения между СССР и польским правительством в изгнании, объявлена амнистия и начато формирование польской армии в СССР.', regionIds: ['ussr', 'poland_west'] }
    ],
    '1941-08': [
      { date: '14 августа', category: 'diplomacy', title: 'Подписана Атлантическая хартия (США и Великобритания)', detail: 'Рузвельт и Черчилль провозглашают общие цели войны: отказ от территориальных захватов, право народов на самоопределение и систему глобальной безопасности.', regionIds: ['united_states', 'united_kingdom'] },
      { date: '25 августа', category: 'alliance', title: 'Иран переходит в лагерь Союзников (Персидский коридор)', detail: 'Ввод советско-британских войск открывает южный маршрут поставок ленд-лиза в СССР и приводит к отречению шаха Резы Пехлеви в пользу его сына.', regionIds: ['iran'] }
    ],
    '1941-09': [
      { date: '24 сентября', category: 'diplomacy', title: 'СССР и 14 союзных правительств присоединяются к Атлантической хартии', detail: 'На Межсоюзнической конференции в Лондоне закреплена общая политическая платформа будущей Антигитлеровской коалиции; создан Французский национальный комитет де Голля.', regionIds: ['united_kingdom', 'ussr'] },
      { date: '29 сентября', category: 'economy', title: 'Открытие Первой Московской конференции по ленд-лизу', detail: 'Миссии Бивербрука и Гарримана прибывают в Москву для согласования срочных поставок самолётов, танков, грузовиков и сырья в СССР.', regionIds: ['ussr', 'united_states'] }
    ],
    '1941-10': [
      { date: '1 октября', category: 'economy', title: 'Подписан Первый Московский протокол поставок', detail: 'США и Великобритания обязуются поставить СССР до июня 1942 года тысячи самолётов, танков, орудий, алюминия и продовольствия.', regionIds: ['ussr', 'united_states', 'united_kingdom'] },
      { date: '15 октября', category: 'politics', title: 'Эвакуация наркоматов и дипкорпуса из Москвы в Куйбышев', detail: 'ГКО постановляет перевести дипломатические миссии и часть правительства в запасную столицу Куйбышев; Сталин и Генштаб остаются в Москве.', regionIds: ['ussr'] },
      { date: '18 октября', category: 'politics', title: 'Генерал Хидэки Тодзио становится премьер-министром Японии', detail: 'Отставка умеренного кабинета Коноэ передаёт власть военному руководству, ускоряющему подготовку к войне против США и Великобритании.', regionIds: ['japan'] }
    ],
    '1941-11': [
      { date: '7 ноября', category: 'economy', title: 'Официальное распространение ленд-лиза на СССР', detail: 'США официально включают Советский Союз в программу ленд-лиза, предоставляя беспроцентный заём на 1 млрд долларов.', regionIds: ['united_states', 'ussr'] },
      { date: '17 ноября', category: 'politics', title: 'Конгресс США разрешает вооружать торговые суда', detail: 'Отмена ключевых ограничений Закона о нейтралитете фактически вовлекает американский торговый флот в прямое снабжение Союзников.', regionIds: ['united_states'] },
      { date: '25–26 ноября', category: 'diplomacy', title: 'Продление Антикоминтерновского пакта и «нота Халла»', detail: 'В Берлине 13 стран «Оси» и сателлитов продлевают пакт (25.11); 26 ноября США вручают Японии ультимативную «ноту Халла» с требованием вывода войск из Китая и Индокитая.', regionIds: ['germany', 'japan', 'united_states'] }
    ],
    '1941-12': [
      { date: '8–11 декабря', category: 'alliance', title: 'США и Китай официально вступают в мировую войну против всей «Оси»', detail: '8 декабря США объявляют войну Японии, 11 декабря Германия и Италия объявляют войну США; 9 декабря Китай формально объявляет войну Германии, Италии и Японии.', regionIds: ['united_states', 'china'] },
      { date: '8–12 декабря', category: 'alliance', title: 'Девять стран Центральной Америки и Карибов объявляют войну «Оси»', detail: 'К Союзникам присоединяются Куба, Панама, Коста-Рика, Доминиканская Республика, Сальвадор, Гватемала, Гаити, Гондурас и Никарагуа.', regionIds: ['cuba', 'panama', 'guatemala'] },
      { date: '21 декабря', category: 'alliance', title: 'Таиланд (Сиам) подписывает военный союз с Японией', detail: 'Бангкок заключает союзный договор с Токио, предоставляя базы для наступления на Бирму и Малайю и входя в лагерь «Оси».', regionIds: ['siam'] },
      { date: '22 декабря', category: 'diplomacy', title: 'Открытие Вашингтонской конференции «Аркадия»', detail: 'Рузвельт и Черчилль закрепляют стратегию «Сначала Германия» и создают Объединённый комитет начальников штабов США и Великобритании.', regionIds: ['united_states', 'united_kingdom'] }
    ],
    '1942-01': [
      { date: '1 января', category: 'alliance', title: 'Подписана Декларация Объединённых Наций (26 государств)', detail: 'СССР, США, Великобритания, Китай и ещё 22 страны формально оформляют Антигитлеровскую коалицию, обязуясь не заключать сепаратный мир.', regionIds: ['united_states', 'ussr', 'united_kingdom', 'china'] },
      { date: '20 января', category: 'society', title: 'Ванзейская конференция в Берлине', detail: 'Высшие чиновники и ведомства Третьего рейха согласовывают административный механизм систематического уничтожения еврейского населения Европы (Холокост).', regionIds: ['germany'] },
      { date: '15–28 января', category: 'diplomacy', title: 'Конференция в Рио-де-Жанейро и перестройка экономики США', detail: 'Большинство стран Латинской Америки рекомендуют разрыв дипотношений с «Осью»; 16 января в США учреждено Управление военного производства.', regionIds: ['brazil', 'united_states'] }
    ],
    '1942-02': [
      { date: '8 февраля', category: 'economy', title: 'Альберт Шпеер возглавляет военную экономику Германии', detail: 'После гибели Фрица Тодта рейхсминистром вооружений становится Шпеер, запускающий рационализацию и рост выпуска техники в Третьем рейхе.', regionIds: ['germany'] },
      { date: '19 февраля', category: 'society', title: 'Указ № 9066 об интернировании японцев в США', detail: 'Власти США начинают принудительное переселение более 110 тыс. американцев японского происхождения с Западного побережья во внутренние лагеря.', regionIds: ['united_states'] },
      { date: '23 февраля', category: 'economy', title: 'Базовое соглашение США и Британии по ленд-лизу', detail: 'Подписан рамочный договор о взаимной помощи и послевоенном отказе от торговых барьеров между двумя крупнейшими экономиками Запада.', regionIds: ['united_states', 'united_kingdom'] }
    ],
    '1942-03': [
      { date: '22 марта', category: 'politics', title: 'Миссия Стаффорда Криппса в Британской Индии', detail: 'Лондон предлагает индийским политическим лидерам статус доминиона после войны в обмен на поддержку военных усилий; переговоры позже срываются.', regionIds: ['british_raj'] },
      { date: 'март', category: 'economy', title: 'Полный перевод автопрома США на военное производство', detail: 'Выпуск гражданских легковых автомобилей в США полностью остановлен — заводы Детройта переходят на танки, авиадвигатели и грузовики.', regionIds: ['united_states'] }
    ],
    '1942-04': [
      { date: '18 апреля', category: 'politics', title: 'Возвращение Пьера Лаваля во главе правительства Виши', detail: 'Под нажимом Берлина сторонник тесного коллаборационизма Лаваль возвращается на пост главы правительства вишистской Франции.', regionIds: ['france_vichy'] },
      { date: '28 апреля', category: 'economy', title: 'Общенациональный контроль цен и карточная система в США', detail: 'Управление ценового регулирования США вводит заморозку цен и поэтапное нормирование дефицитных товаров (сахар, бензин, кофе, шины).', regionIds: ['united_states'] }
    ],
    '1942-05': [
      { date: '22 мая', category: 'alliance', title: 'Мексика вступает в войну на стороне Союзников', detail: 'После потопления немецкими подлодками мексиканских танкеров Мехико объявляет войну Германии, Италии и Японии.', regionIds: ['mexico'] },
      { date: '26 мая', category: 'alliance', title: 'Подписан Англо-советский союзный договор (на 20 лет)', detail: 'В Лондоне В. М. Молотов и Энтони Иден подписывают договор о союзе в войне и послевоенном сотрудничестве в Европе.', regionIds: ['ussr', 'united_kingdom'] },
      { date: '27 мая', category: 'politics', title: 'Покушение на Рейнхарда Гейдриха в Праге', detail: 'Чехословацкие диверсанты смертельно ранят имперского протектора Богемии и Моравии (операция «Антропоид»), что вызывает волну нацистского террора.', regionIds: ['bohemia_moravia'] }
    ],
    '1942-06': [
      { date: '11 июня', category: 'economy', title: 'Советско-американское соглашение о взаимопомощи (ленд-лиз)', detail: 'В Вашингтоне закреплена юридическая база регулярных поставок вооружений, грузовиков, продовольствия и станков из США в СССР.', regionIds: ['ussr', 'united_states'] },
      { date: '18 июня', category: 'society', title: 'Официальный старт Манхэттенского проекта', detail: 'Американская программа разработки атомной бомбы передаётся Инженерному корпусу армии США, переходя к промышленному масштабу.', regionIds: ['united_states'] },
      { date: '10 июня', category: 'society', title: 'Трагедия чешской деревни Лидице', detail: 'Нацисты стирают Лидице с лица земли в отместку за гибель Гейдриха — преступление становится мировым символом оккупационного террора.', regionIds: ['bohemia_moravia'] }
    ],
    '1942-07': [
      { date: '28 июля', category: 'politics', title: 'Приказ НКО № 227 («Ни шагу назад!»)', detail: 'На фоне тяжелейшего прорыва вермахта к Дону и Кавказу советское руководство вводит жёсткие меры по укреплению дисциплины и обороны.', regionIds: ['ussr'] },
      { date: '16–17 июля', category: 'society', title: 'Облава «Вель д’Ив» в Париже', detail: 'Французская полиция режима Виши арестовывает более 13 тыс. евреев в Париже для последующей депортации в нацистские лагеря смерти.', regionIds: ['france_north', 'france_vichy'] },
      { date: '24–25 июля', category: 'diplomacy', title: 'Согласование приоритета высадки в Северной Африке', detail: 'Рузвельт и Черчилль принимают политическое решение отложить вторжение во Францию и провести в 1942 году операцию «Факел».', regionIds: ['united_states', 'united_kingdom'] }
    ],
    '1942-08': [
      { date: '22 августа', category: 'alliance', title: 'Бразилия вступает в войну на стороне Союзников', detail: 'После серии торпедных атак на бразильские суда Рио-де-Жанейро объявляет войну Германии и Италии, становясь единственной страной Южной Америки, отправившей экспедиционный корпус в Европу.', regionIds: ['brazil'] },
      { date: '8 августа', category: 'politics', title: 'Начало движения «Вон из Индии!» (Quit India)', detail: 'Махатма Ганди и Индийский национальный конгресс требуют немедленной независимости от Британии; колониальные власти арестовывают руководство партии.', regionIds: ['british_raj'] },
      { date: '9–17 августа', category: 'diplomacy', title: 'Вторая Московская конференция и 7-я симфония в Ленинграде', detail: 'Черчилль впервые встречается со Сталиным в Москве (12–17.08) для разъяснения сроков Второго фронта; 9 августа в осаждённом Ленинграде звучит симфония Шостаковича.', regionIds: ['ussr', 'united_kingdom'] }
    ],
    '1942-09': [
      { date: '17 сентября', category: 'society', title: 'Генерал Лесли Гровс возглавляет Манхэттенский проект', detail: 'Утверждается площадка в Ок-Ридже (Теннесси) для обогащения урана — атомный проект США переходит в фазу строительства заводов.', regionIds: ['united_states'] },
      { date: '4 сентября', category: 'economy', title: 'Закон о трудовой повинности в вишистской Франции', detail: 'Власти Виши вводят принудительную мобилизацию французских рабочих на заводы Германии, что ускоряет рост движения Сопротивления (маки).', regionIds: ['france_vichy'] }
    ],
    '1942-10': [
      { date: '9 октября', category: 'politics', title: 'Введение полного единоначалия в Красной армии', detail: 'Указ Президиума ВС СССР упраздняет институт военных комиссаров с двойным подчинением, закрепляя полноту ответственности командиров.', regionIds: ['ussr'] },
      { date: '6 октября', category: 'economy', title: 'Подписан Второй протокол ленд-лиза для СССР', detail: 'В Вашингтоне согласован новый график поставок на 1942–1943 годы с расширением маршрутов через Иран и советский Дальний Восток.', regionIds: ['ussr', 'united_states'] },
      { date: '9 октября', category: 'diplomacy', title: 'США и Британия объявляют об отказе от экстерриториальности в Китае', detail: 'Политический жест в поддержку Чан Кайши и укрепления статуса Китая как великой державы-союзницы.', regionIds: ['china'] }
    ],
    '1942-11': [
      { date: '8–13 ноября', category: 'alliance', title: 'Французская Северная и Западная Африка переходят к Союзникам', detail: 'После высадки «Факел» Алжир, Марокко, Сенегал и Мадагаскар выходят из подчинения Виши и включаются в борьбу против «Оси».', regionIds: ['algeria_france', 'morocco_france', 'french_west_africa'] },
      { date: '11–27 ноября', category: 'politics', title: 'Оккупация зоны Виши и затопление флота в Тулоне', detail: 'Германия и Италия занимают юг Франции (операция «Антон»), ликвидируя автономию Виши; 27 ноября французские моряки затапливают 77 кораблей, чтобы не сдать их вермахту.', regionIds: ['france_vichy'] }
    ],
    '1942-12': [
      { date: '2 декабря', category: 'society', title: 'Запуск первого ядерного реактора (Chicago Pile-1)', detail: 'Команда Энрико Ферми в Чикагском университете впервые в истории осуществляет самоподдерживающуюся цепную ядерную реакцию.', regionIds: ['united_states'] },
      { date: '17 декабря', category: 'diplomacy', title: 'Совместная декларация Союзников с осуждением Холокоста', detail: '12 правительств Объединённых Наций официально заявляют о фактах массового уничтожения евреев нацистами и обещают возмездие виновным.', regionIds: ['united_kingdom', 'ussr', 'united_states'] },
      { date: '1–28 декабря', category: 'society', title: '«Доклад Бевериджа» в Британии и переход Джибути к де Голлю', detail: 'В Лондоне представлен план послевоенного социального государства (1.12); 28 декабря Французское Сомали присоединяется к «Свободной Франции».', regionIds: ['united_kingdom', 'french_somaliland'] }
    ],
    '1943-01': [
      { date: '14–24 января', category: 'diplomacy', title: 'Конференция в Касабланке: курс на «безоговорочную капитуляцию»', detail: 'Рузвельт и Черчилль утверждают высадку на Сицилии, усиление бомбардировок Германии и политическую формулу безоговорочной капитуляции «Оси».', regionIds: ['morocco_france', 'united_states', 'united_kingdom'] },
      { date: '16–20 января', category: 'alliance', title: 'Ирак объявляет войну «Оси», Чили разрывает с ней отношения', detail: '16 января Ирак официально вступает в войну в лагере Объединённых Наций; 20 января Чили прекращает дипломатические отношения с Берлином, Римом и Токио.', regionIds: ['iraq', 'chile'] },
      { date: '11 января', category: 'diplomacy', title: 'Подписаны договоры об отмене неравноправных концессий в Китае', detail: 'США и Великобритания юридически закрепляют отказ от прав экстерриториальности на китайской территории.', regionIds: ['china'] }
    ],
    '1943-02': [
      { date: '18 февраля', category: 'politics', title: 'Речь Геббельса о «тотальной войне» в Берлине', detail: 'После сталинградской катастрофы нацистское руководство переводит экономику и общество Рейха на режим предельной мобилизации.', regionIds: ['germany'] },
      { date: '18–22 февраля', category: 'society', title: 'Арест и казнь участников «Белой розы» в Мюнхене', detail: 'Гестапо ликвидирует антинацистскую студенческую группу Ганса и Софи Шолль, распространявшую листовки против войны и диктатуры.', regionIds: ['germany'] },
      { date: '9 февраля', category: 'economy', title: 'Введение 48-часовой военной рабочей недели в США', detail: 'Белый дом утверждает расширенный график работы в ключевых оборонных центрах для ускорения выпуска судов и авиации.', regionIds: ['united_states'] }
    ],
    '1943-03': [
      { date: 'март', category: 'society', title: 'Массовое внедрение пенициллина в госпиталях Союзников', detail: 'В США и Великобритании налажен промышленный выпуск первого антибиотика, спасающего десятки тысяч раненых от инфекций.', regionIds: ['united_states', 'united_kingdom'] },
      { date: '12–29 марта', category: 'diplomacy', title: 'Переговоры Энтони Идена в Вашингтоне о послевоенном мире', detail: 'Главы дипломатии Великобритании и США обсуждают границы в Восточной Европе и контуры будущей всемирной организации безопасности.', regionIds: ['united_kingdom', 'united_states'] }
    ],
    '1943-04': [
      { date: '25 апреля', category: 'diplomacy', title: 'СССР разрывает отношения с польским правительством в Лондоне', detail: 'После обращения польского правительства в Красный Крест по вопросу Катыни Москва прерывает дипломатические связи с кабинетом Сикорского.', regionIds: ['ussr', 'poland_west'] },
      { date: '19 апреля', category: 'society', title: 'Начало восстания в Варшавском гетто', detail: 'Бойцы подпольных еврейских организаций вступают в неравный бой с частями СС, пытавшимися провести окончательную ликвидацию гетто.', regionIds: ['poland_west'] },
      { date: '7–30 апреля', category: 'alliance', title: 'Боливия объявляет войну «Оси»; Бермудская конференция', detail: '7 апреля Боливия вступает в войну на стороне Союзников; 19–30 апреля США и Британия проводят конференцию по проблеме беженцев из Европы.', regionIds: ['bolivia'] }
    ],
    '1943-05': [
      { date: '15 мая', category: 'politics', title: 'Роспуск Коминтерна', detail: 'Президиум Исполкома Коминтерна в Москве объявляет о самороспуске организации — важный дипломатический жест СССР в адрес западных Союзников.', regionIds: ['ussr'] },
      { date: '12–25 мая', category: 'diplomacy', title: 'Вашингтонская конференция «Трайдент»', detail: 'Рузвельт и Черчилль утверждают план подготовки вторжения во Францию к весне 1944 года и активизацию наступления на Тихом океане.', regionIds: ['united_states', 'united_kingdom'] },
      { date: '27 мая', category: 'politics', title: 'Первое заседание Национального совета Сопротивления во Франции', detail: 'Жан Мулен объединяет разрозненные подпольные движения и партии оккупированной Франции под единым политическим центром.', regionIds: ['france_north'] }
    ],
    '1943-06': [
      { date: '3 июня', category: 'politics', title: 'Создан Французский комитет национального освобождения (ФКНО)', detail: 'В Алжире Шарль де Голль и Анри Жиро формируют единый орган власти Свободной Франции, готовящий восстановление республики.', regionIds: ['algeria_france', 'france_north'] },
      { date: '25 июня', category: 'economy', title: 'Закон Смита — Коннэлли о трудовых спорах в США', detail: 'Конгресс наделяет федеральное правительство правом брать под контроль бастующие предприятия, критически важные для военной экономики.', regionIds: ['united_states'] }
    ],
    '1943-07': [
      { date: '25 июля', category: 'politics', title: 'Свержение и арест Бенито Муссолини в Италии', detail: 'Большой фашистский совет выносит вотум недоверия дуче; король Виктор Эммануил III арестовывает Муссолини и поручает маршалу Бадольо возглавить правительство.', regionIds: ['italy_south', 'italy_north'] },
      { date: '14 июля', category: 'alliance', title: 'Французские Антилы и Гвиана переходят на сторону Союзников', detail: 'Мартиника, Гваделупа и Французская Гвиана порывают с режимом Виши и признают власть ФКНО в Алжире.', regionIds: ['martinique', 'guadeloupe', 'french_guiana'] }
    ],
    '1943-08': [
      { date: '17–24 августа', category: 'diplomacy', title: 'Первая Квебекская конференция и секретное ядерное соглашение', detail: 'США и Великобритания утверждают операцию «Оверлорд» и подписывают Квебекское соглашение об объединении усилий по созданию атомной бомбы.', regionIds: ['canada', 'united_states', 'united_kingdom'] },
      { date: '26 августа', category: 'diplomacy', title: 'Признание ФКНО державами Антигитлеровской коалиции', detail: 'СССР, США и Великобритания официально признают Французский комитет национального освобождения представителем интересов Франции.', regionIds: ['algeria_france'] },
      { date: '29 августа', category: 'politics', title: 'Отставка правительства Дании и введение военного положения', detail: 'После волны забастовок и саботажа датский кабинет уходит в отставку, моряки затапливают флот, а Германия берёт страну под прямое военное управление.', regionIds: ['denmark'] }
    ],
    '1943-09': [
      { date: '8 сентября', category: 'alliance', title: 'Перемирие и раскол Италии — выход из блока «Оси»', detail: 'Объявлена капитуляция Италии: юг переходит в лагерь Союзников, а вермахт оккупирует север и создаёт марионеточную Итальянскую социальную республику во главе с освобождённым Муссолини.', regionIds: ['italy_south', 'italy_north'] },
      { date: '9 сентября', category: 'alliance', title: 'Иран официально объявляет войну Германии', detail: 'Тегеран формально присоединяется к Декларации Объединённых Наций, закрепляя статус полноправного союзника.', regionIds: ['iran'] },
      { date: '4 сентября', category: 'society', title: 'Восстановление Московского патриархата в СССР', detail: 'После встречи Сталина с иерархами Русской православной церкви разрешены выборы патриарха и открытие части закрытых храмов и духовных школ.', regionIds: ['ussr'] }
    ],
    '1943-10': [
      { date: '19–30 октября', category: 'diplomacy', title: 'Московская конференция министров иностранных дел', detail: 'СССР, США и Великобритания принимают декларации о создании будущей ООН, суде над военными преступниками и восстановлении независимой Австрии.', regionIds: ['ussr', 'austria'] },
      { date: '13 октября', category: 'alliance', title: 'Королевство Италия объявляет войну Германии', detail: 'Правительство Бадольо на юге Италии получает статус «совместно воюющей стороны» в составе Антигитлеровской коалиции.', regionIds: ['italy_south'] },
      { date: '12 октября', category: 'diplomacy', title: 'Португалия открывает Азорские острова для Союзников; спасение евреев Дании', detail: 'Нейтральная Португалия предоставляет Британии и США базы в Атлантике (12.10); в октябре датское подполье переправляет свыше 7 тыс. евреев в нейтральную Швецию.', regionIds: ['portugal', 'denmark', 'sweden'] }
    ],
    '1943-11': [
      { date: '28 нояб. — 1 дек.', category: 'diplomacy', title: 'Тегеранская конференция «Большой тройки»', detail: 'Первая личная встреча Сталина, Рузвельта и Черчилля: согласованы сроки Второго фронта в Европе (май–июнь 1944), будущее вступление СССР против Японии и послевоенные границы.', regionIds: ['iran', 'ussr', 'united_states', 'united_kingdom'] },
      { date: '22–26 ноября', category: 'diplomacy', title: 'Каирская конференция по будущему Азии', detail: 'Рузвельт, Черчилль и Чан Кайши заявляют о возвращении Китаю Маньчжурии и Тайваня и предоставлении независимости Корее после разгрома Японии.', regionIds: ['egypt', 'china', 'korea'] },
      { date: '9–26 ноября', category: 'society', title: 'Учреждение ЮНРРА (44 страны) и вступление Колумбии', detail: '9 ноября создана Администрация помощи и восстановления ООН (ЮНРРА) для освобождаемых стран; 26 ноября Колумбия объявляет состояние войны с Германией.', regionIds: ['colombia'] }
    ],
    '1943-12': [
      { date: '12 декабря', category: 'alliance', title: 'Советско-чехословацкий договор о дружбе и союзе', detail: 'Во время визита Эдварда Бенеша в Москву подписан 20-летний договор о взаимопомощи и послевоенном сотрудничестве.', regionIds: ['ussr', 'bohemia_moravia'] },
      { date: '14–24 декабря', category: 'politics', title: 'Новый гимн СССР и назначение Эйзенхауэра главкомом «Оверлорда»', detail: 'В СССР утверждён новый государственный гимн вместо «Интернационала» (14.12); Дуайт Эйзенхауэр официально назначен командующим силами вторжения в Европу (24.12).', regionIds: ['ussr', 'united_states'] }
    ],
    '1944-01': [
      { date: '27 января', category: 'alliance', title: 'Либерия объявляет войну Германии и Японии', detail: 'Монровия вступает в Антигитлеровскую коалицию, обеспечивая Союзникам ключевые плантации натурального каучука и аэродромы в Западной Африке.', regionIds: ['liberia'] },
      { date: '26 января', category: 'diplomacy', title: 'Аргентина разрывает дипломатические отношения с «Осью»', detail: 'Под давлением США и союзников Буэнос-Айрес прекращает официальные контакты с Германией и Японией.', regionIds: ['argentina'] },
      { date: '14 января', category: 'diplomacy', title: 'Начало работы Европейской консультативной комиссии в Лондоне', detail: 'Представители СССР, США и Великобритании приступают к разработке проекта зон оккупации Германии и условий её капитуляции.', regionIds: ['united_kingdom', 'germany'] }
    ],
    '1944-02': [
      { date: '1 февраля', category: 'politics', title: 'Расширение внешнеполитических прав союзных республик СССР', detail: 'Верховный Совет СССР разрешает союзным республикам иметь собственные наркоматы иностранных дел — шаг к будущему представительству УССР и БССР в ООН.', regionIds: ['ussr'] },
      { date: 'февраль', category: 'society', title: 'Запуск электронной машины Colossus Mark 1 в Блетчли-Парке', detail: 'Первая британская программируемая ЭВМ резко ускоряет взлом шифрованной телетайпной переписки высшего командования вермахта.', regionIds: ['united_kingdom'] }
    ],
    '1944-03': [
      { date: '19 марта', category: 'politics', title: 'Немецкая оккупация союзной Венгрии (операция «Маргарете»)', detail: 'Вермахт занимает Венгрию, чтобы предотвратить тайные переговоры регента Миклоша Хорти о выходе из блока «Оси».', regionIds: ['hungary'] },
      { date: '14–27 марта', category: 'diplomacy', title: 'Дипотношения СССР с Италией и зондаж перемирия с Финляндией', detail: '14 марта СССР устанавливает прямые дипломатические отношения с правительством Бадольо; 27 марта в Москве проходят предварительные переговоры с финской делегацией.', regionIds: ['italy_south', 'finland'] }
    ],
    '1944-04': [
      { date: '20 апреля', category: 'economy', title: 'Турция прекращает экспорт хромовой руды в Германию', detail: 'Под давлением Союзников Анкара перекрывает поставки критически важного для немецкой металлургии хрома.', regionIds: ['turkey'] },
      { date: 'апрель', category: 'diplomacy', title: 'Нефтяное давление Союзников на Испанию по поставкам вольфрама', detail: 'Эмбарго на нефть вынуждает правительство Франко вступить в переговоры о сворачивании экспорта стратегического вольфрама в Третий рейх.', regionIds: ['spain'] }
    ],
    '1944-05': [
      { date: '2 мая', category: 'economy', title: 'Союзно-испанское соглашение о вольфраме', detail: 'Мадрид резко ограничивает продажу вольфрама Германии, закрывает немецкое консульство в Танжере и высылает агентуру «Оси».', regionIds: ['spain'] },
      { date: '12 мая', category: 'diplomacy', title: 'Совместное предупреждение «Большой тройки» сателлитам Рейха', detail: 'СССР, США и Великобритания обращаются к Венгрии, Румынии, Болгарии и Финляндии с призывом выйти из союза с Гитлером ради смягчения условий мира.', regionIds: ['hungary', 'romania', 'bulgaria', 'finland'] }
    ],
    '1944-06': [
      { date: '3 июня', category: 'politics', title: 'Провозглашено Временное правительство Французской Республики', detail: 'Накануне высадки в Нормандии ФКНО Шарля де Голля преобразуется в официальное временное правительство освобождаемой Франции.', regionIds: ['france_north'] },
      { date: '17 июня', category: 'politics', title: 'Исландия провозглашает полную независимость', detail: 'По итогам общенационального референдума Исландия расторгает унию с оккупированной Данией и становится независимой республикой.', regionIds: ['iceland'] },
      { date: '22–26 июня', category: 'society', title: 'Закон G.I. Bill в США и пакт Рюти — Риббентропа', detail: '22 июня в США подписана программа образования и ипотеки для ветеранов (G.I. Bill); 26 июня личное обязательство президента Рюти временно удерживает Финляндию в войне.', regionIds: ['united_states', 'finland'] }
    ],
    '1944-07': [
      { date: '1–22 июля', category: 'economy', title: 'Бреттон-Вудская конференция (44 государства)', detail: 'Закладывается послевоенная мировая финансовая архитектура: учреждены Международный валютный фонд (МВФ), Всемирный банк и привязка валют к доллару США.', regionIds: ['united_states'] },
      { date: '20 июля', category: 'politics', title: 'Заговор 20 июля: покушение Штауффенберга на Гитлера', detail: 'Попытка военного переворота (операция «Валькирия») в Германии проваливается; за ней следуют массовые аресты и казни участников заговора.', regionIds: ['germany'] },
      { date: '18–21 июля', category: 'politics', title: 'Отставка премьера Тодзио в Японии и создание ПКНО в Польше', detail: 'После потери Сайпана кабинет Хидэки Тодзио уходит в отставку (18.07); 21 июля на освобождённой территории создан просоветский Польский комитет национального освобождения.', regionIds: ['japan', 'poland_east'] }
    ],
    '1944-08': [
      { date: '23–25 августа', category: 'alliance', title: 'Румыния выходит из «Оси» и переходит на сторону Союзников', detail: 'Король Михай I арестовывает маршала Антонеску; 25 августа Румыния объявляет войну Германии и поворачивает армию против вермахта.', regionIds: ['romania'] },
      { date: '21 августа', category: 'diplomacy', title: 'Открытие конференции в Думбартон-Оксе (проект ООН)', detail: 'Делегации СССР, США, Великобритании и Китая согласовывают структуру будущей Организации Объединённых Наций и Совета Безопасности.', regionIds: ['united_states'] },
      { date: '2–25 августа', category: 'diplomacy', title: 'Турция разрывает отношения с Германией; де Голль в Париже', detail: '2 августа Анкара прекращает дипотношения и торговлю с Рейхом; 25 августа Временное правительство Франции обосновывается в освобождённом Париже.', regionIds: ['turkey', 'france_north'] }
    ],
    '1944-09': [
      { date: '19 сентября', category: 'alliance', title: 'Финляндия подписывает Московское перемирие и выходит из «Оси»', detail: 'Хельсинки прекращает войну с СССР и Великобританией, обязуясь разоружить и вытеснить немецкие войска с севера страны (Лапландская война).', regionIds: ['finland'] },
      { date: '9 сентября', category: 'alliance', title: 'Болгария меняет сторону и объявляет войну Германии', detail: 'После антифашистского переворота в Софии новое правительство Отечественного фронта выходит из «Оси» и присоединяется к борьбе против вермахта.', regionIds: ['bulgaria'] },
      { date: '5–16 сентября', category: 'economy', title: 'Таможенная конвенция Бенилюкс и Вторая Квебекская конференция', detail: 'Бельгия, Нидерланды и Люксембург закладывают основу экономической интеграции (5.09); в Квебеке (12–16.09) США и Британия обсуждают послевоенную политику в Германии.', regionIds: ['belgium', 'netherlands', 'luxembourg'] }
    ],
    '1944-10': [
      { date: '9–19 октября', category: 'diplomacy', title: 'Четвёртая Московская конференция («соглашение о процентах»)', detail: 'Черчилль и Сталин неформально обсуждают послевоенное влияние в странах Юго-Восточной Европы (Греции, Румынии, Болгарии, Югославии и Венгрии).', regionIds: ['ussr', 'united_kingdom'] },
      { date: '15 октября', category: 'politics', title: 'Переворот «Скрещённых стрел» в Венгрии', detail: 'После попытки Хорти объявить перемирие немцы отстраняют его от власти и ставят во главе Будапешта ультраправый режим Ференца Салаши.', regionIds: ['hungary'] },
      { date: '23 октября', category: 'diplomacy', title: 'Официальное признание Временного правительства Франции', detail: 'СССР, США и Великобритания признают правительство Шарля де Голля законной властью освобождённой Франции.', regionIds: ['france_north'] }
    ],
    '1944-11': [
      { date: '7 ноября', category: 'politics', title: 'Переизбрание Франклина Рузвельта на четвёртый срок', detail: 'Американские избиратели в четвёртый раз доверяют Рузвельту руководство страной на завершающем этапе войны и в создании послевоенного порядка.', regionIds: ['united_states'] },
      { date: '14 ноября', category: 'diplomacy', title: 'Утверждён план зон оккупации Германии и Берлина', detail: 'Европейская консультативная комиссия в Лондоне закрепляет границы будущих оккупационных зон и схему союзного контрольного механизма.', regionIds: ['germany'] },
      { date: '28–29 ноября', category: 'alliance', title: 'Антифашистское правительство Албании вступает в Тирану', detail: 'После ухода немецких войск в освобождённой столице начинает работу временное правительство — Албания возвращается в лагерь Союзников.', regionIds: ['albania'] }
    ],
    '1944-12': [
      { date: '10 декабря', category: 'alliance', title: 'Подписан Франко-советский договор о союзе', detail: 'В Москве Шарль де Голль и И. В. Сталин заключают 20-летний договор о союзе и взаимной помощи, укрепляющий международный вес возрождаемой Франции.', regionIds: ['france_north', 'ussr'] },
      { date: '22 декабря', category: 'politics', title: 'Временное национальное правительство Венгрии в Дебрецене', detail: 'На освобождённом востоке Венгрии формируется альтернативное правительство генерала Белы Миклоша, готовящее перемирие с Антигитлеровской коалицией.', regionIds: ['hungary'] },
      { date: 'декабрь', category: 'politics', title: 'Политический кризис и «Декабрьские события» в Афинах', detail: 'В освобождённой Греции вспыхивает острое вооружённое противостояние между левым Сопротивлением (ЭЛАС) и правительством при поддержке британских сил.', regionIds: ['greece'] }
    ],
    '1945-01': [
      { date: '20 января', category: 'alliance', title: 'Венгрия подписывает перемирие и объявляет войну Германии', detail: 'Временное правительство Венгрии в Москве официально выходит из блока «Оси» и обязуется выставить дивизии против вермахта.', regionIds: ['hungary'] },
      { date: '5 января', category: 'diplomacy', title: 'СССР признаёт Временное правительство Польши', detail: 'Москва устанавливает дипотношения с люблинским правительством, что вызывает острые споры с США и Великобританией перед Ялтой.', regionIds: ['poland_west', 'ussr'] },
      { date: '27 января', category: 'society', title: 'Освобождение лагеря смерти Освенцим (Аушвиц-Биркенау)', detail: 'Красная армия освобождает крупнейший нацистский комплекс лагерей уничтожения — преступления режима становятся достоянием мировой общественности.', regionIds: ['poland_west'] }
    ],
    '1945-02': [
      { date: '4–11 февраля', category: 'diplomacy', title: 'Ялтинская (Крымская) конференция «Большой тройки»', detail: 'Сталин, Рузвельт и Черчилль согласовывают 4 зоны оккупации Германии (с участием Франции), уставные принципы Совбеза ООН и вступление СССР в войну с Японией.', regionIds: ['ussr', 'germany'] },
      { date: '23 февраля', category: 'alliance', title: 'Турция объявляет войну Германии и Японии', detail: 'Анкара присоединяется к Антигитлеровской коалиции до крайнего срока 1 марта, чтобы войти в число стран-учредителей ООН.', regionIds: ['turkey'] },
      { date: 'февраль', category: 'alliance', title: 'Волна присоединений стран Южной Америки и Ближнего Востока к Союзникам', detail: 'Перед конференцией ООН войну «Оси» объявляют Перу, Эквадор, Парагвай, Уругвай, Венесуэла, а также Египет, Сирия и Ливан.', regionIds: ['peru', 'ecuador', 'paraguay', 'uruguay', 'venezuela'] }
    ],
    '1945-03': [
      { date: '1–27 марта', category: 'alliance', title: 'Саудовская Аравия и Аргентина присоединяются к Союзникам', detail: '1 марта войну «Оси» объявляет Саудовская Аравия, 3 марта Финляндия формально объявляет войну Германии, а 27 марта к коалиции присоединяется Аргентина.', regionIds: ['saudi_arabia', 'argentina', 'finland'] },
      { date: '6–22 марта', category: 'diplomacy', title: 'Чапультепекский акт и создание Лиги арабских государств', detail: '6 марта страны Западного полушария подписывают пакт о взаимной обороне в Мехико; 22 марта в Каире учреждена Лига арабских государств.', regionIds: ['mexico', 'egypt'] },
      { date: '19 марта', category: 'economy', title: 'Приказ Гитлера «Нерон» о выжженной земле', detail: 'Фюрер требует уничтожить всю инфраструктуру Германии при отступлении, однако Альберт Шпеер и местные руководители фактически саботируют приказ.', regionIds: ['germany'] }
    ],
    '1945-04': [
      { date: '12 апреля', category: 'politics', title: 'Смерть президента США Франклина Д. Рузвельта', detail: 'За несколько недель до победы в Европе умирает Рузвельт; присягу президента США принимает вице-президент Гарри Трумэн.', regionIds: ['united_states'] },
      { date: '25 апреля', category: 'diplomacy', title: 'Открытие учредительной конференции ООН в Сан-Франциско', detail: 'Делегации 50 государств Антигитлеровской коалиции приступают к выработке окончательного текста Устава ООН.', regionIds: ['united_states'] },
      { date: '5 апреля', category: 'diplomacy', title: 'СССР денонсирует пакт о нейтралитете с Японией', detail: 'Москва официально уведомляет Токио об отказе продлевать пакт 1941 года в соответствии с ялтинскими договорённостями.', regionIds: ['ussr', 'japan'] },
      { date: '27–30 апреля', category: 'politics', title: 'Провозглашение Второй Австрийской Республики; крах диктатур «Оси»', detail: '27 апреля в освобождённой Вене сформировано временное правительство Карла Реннера; 28 апреля казнён Муссолини, 30 апреля кончает с собой Гитлер.', regionIds: ['austria', 'germany'] }
    ],
    '1945-05': [
      { date: '7–8 мая', category: 'diplomacy', title: 'Подписание Акта о безоговорочной капитуляции Германии', detail: 'В Реймсе (7 мая) и Карлсхорсте (в ночь на 9 мая по московскому времени) оформлена полная капитуляция вермахта — война в Европе завершена.', regionIds: ['germany'] },
      { date: '23 мая', category: 'politics', title: 'Арест «Фленсбургского правительства» и начало оккупации Германии', detail: 'Союзники распускают и арестовывают кабинет адмирала Дёница; Третий рейх ликвидирован, управление переходит к оккупационным властям Союзников.', regionIds: ['germany'] },
      { date: '23 мая', category: 'politics', title: 'Роспуск военного коалиционного кабинета в Великобритании', detail: 'После победы в Европе лейбористы выходят из коалиции Черчилля — в стране назначены первые с 1935 года всеобщие парламентские выборы.', regionIds: ['united_kingdom'] }
    ],
    '1945-06': [
      { date: '26 июня', category: 'diplomacy', title: 'Подписание Устава Организации Объединённых Наций (ООН)', detail: 'В Сан-Франциско 50 стран-основательниц подписывают Устав ООН, создавая новую систему международной безопасности.', regionIds: ['united_states'] },
      { date: '5 июня', category: 'politics', title: 'Берлинская декларация и учреждение Союзного контрольного совета', detail: 'СССР, США, Великобритания и Франция официально принимают верховную власть в Германии и закрепляют 4 зоны оккупации.', regionIds: ['germany'] },
      { date: '24–28 июня', category: 'society', title: 'Парад Победы в Москве и правительство национального единства в Польше', detail: '24 июня на Красной площади проходит Парад Победы; 28 июня в Варшаве сформировано компромиссное правительство Польши, признанное Западом.', regionIds: ['ussr', 'poland_west'] }
    ],
    '1945-07': [
      { date: '17–26 июля', category: 'diplomacy', title: 'Потсдамская конференция и Потсдамская декларация Японии', detail: 'Лидеры «Большой тройки» решают судьбу послевоенной Европы; 26 июля США, Великобритания и Китай выдвигают Японии ультиматум о безоговорочной капитуляции.', regionIds: ['germany', 'japan'] },
      { date: '16 июля', category: 'society', title: 'Ядерное испытание «Тринити» в США', detail: 'На полигоне в Нью-Мексико успешно взорвано первое в истории атомное устройство — начало ядерной эпохи.', regionIds: ['united_states'] },
      { date: '26 июля', category: 'politics', title: 'Победа лейбористов на выборах в Великобритании', detail: 'Клемент Эттли одерживает убедительную победу и сменяет Уинстона Черчилля на посту премьер-министра прямо в разгар Потсдамской конференции.', regionIds: ['united_kingdom'] }
    ],
    '1945-08': [
      { date: '2 августа', category: 'diplomacy', title: 'Подписано Потсдамское соглашение', detail: 'Закреплены денацификация, демилитаризация и демократизация Германии, порядок репараций и западная граница Польши по линии Одер — Нейсе.', regionIds: ['germany', 'poland_west'] },
      { date: '8–14 августа', category: 'diplomacy', title: 'Устав Нюрнбергского трибунала и советско-китайский договор', detail: '8 августа в Лондоне учреждён Международный военный трибунал для суда над главными военными преступниками; 14 августа СССР и Китай подписывают союзный договор, а США и СССР согласуют границу зон в Корее по 38-й параллели.', regionIds: ['united_kingdom', 'china', 'korea'] },
      { date: '15–17 августа', category: 'politics', title: 'Обращение императора Хирохито и начало деколонизации Азии', detail: '15 августа император Японии объявляет по радио о принятии Потсдамской декларации; 17 августа Сукарно провозглашает независимость Индонезии.', regionIds: ['japan', 'dutch_east_indies'] }
    ],
    '1945-09': [
      { date: '2 сентября', category: 'diplomacy', title: 'Акт о капитуляции Японии и возвращение Тайваня Китаю', detail: 'На борту линкора «Миссури» официально завершается Вторая мировая война; в Японии начинается союзная оккупация генерала Макартура, а Тайвань переходит к Китаю.', regionIds: ['japan', 'taiwan'] },
      { date: '2 сентября', category: 'politics', title: 'Провозглашение независимости Вьетнама', detail: 'В Ханое Хо Ши Мин зачитывает Декларацию независимости Демократической Республики Вьетнам, открывая послевоенную эпоху распада колониальных империй.', regionIds: ['french_indochina'] },
      { date: '2 сентября', category: 'economy', title: 'Официальное завершение военных поставок по ленд-лизу', detail: 'С окончанием боевых действий США прекращают военный ленд-лиз; державы переходят к послевоенному восстановлению и запуску институтов ООН.', regionIds: ['united_states'] }
    ]
  };

  // Precompute all 73 months' faction tables cleanly
  function buildMonthlyStates() {
    var states = [];
    var current = Object.assign({}, INITIAL_FACTIONS);

    for (var i = 0; i < MONTH_DETAILS.length; i++) {
      var m = MONTH_DETAILS[i];
      var ym = m.month;
      if (FACTION_CHANGES[ym]) {
        var patch = FACTION_CHANGES[ym];
        var pkeys = Object.keys(patch);
        for (var j = 0; j < pkeys.length; j++) {
          current[pkeys[j]] = patch[pkeys[j]];
        }
      }

      states.push({
        index: i,
        month: ym,
        label: m.label,
        phaseTag: m.phaseTag,
        summary: m.summary,
        events: (NON_MILITARY_EVENTS[ym] || []).slice(),
        factions: Object.assign({}, current),
        frontlines: []
      });
    }
    return states;
  }

  var MONTHS = buildMonthlyStates();

  var payload = {
    FACTION_META: FACTION_META,
    EVENT_CATEGORY_META: EVENT_CATEGORY_META,
    NON_MILITARY_EVENTS: NON_MILITARY_EVENTS,
    MONTHS: MONTHS,
    INITIAL_FACTIONS: INITIAL_FACTIONS,
    FACTION_CHANGES: FACTION_CHANGES,
    buildMonthlyStates: buildMonthlyStates
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = payload; }
  root.WW2_TIMELINE = payload;
})(typeof window !== 'undefined' ? window : globalThis);
