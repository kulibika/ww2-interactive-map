// Lazy-loaded tactical battle module: normandy
(function (root) {
  var BATTLE = {
    "id": "normandy",
    "battleId": "normandy_1944",
    "title": "Высадка в Нормандии",
    "subtitle": "Операция «Оверлорд»: День «Д», прорыв «Кобра» и Фалезский котёл",
    "dates": "6 июня — 25 августа 1944",
    "sides": {
      "allies": {
        "label": "Союзники (США, Брит., Канада)",
        "shortLabel": "Союзники"
      },
      "axis": {
        "label": "Вермахт (Ось)",
        "shortLabel": "Вермахт"
      }
    },
    "center": [
      49.12,
      -0.75
    ],
    "zoom": 8,
    "landmarks": [
      {
        "name": "Пляж Юта (США)",
        "lat": 49.415,
        "lon": -1.175,
        "kind": "fort",
        "labelPos": "left"
      },
      {
        "name": "Пляж Омаха (США)",
        "lat": 49.369,
        "lon": -0.878,
        "kind": "fort",
        "labelPos": "top"
      },
      {
        "name": "Пляж Голд (Брит.)",
        "lat": 49.344,
        "lon": -0.57,
        "kind": "fort",
        "labelPos": "bottom"
      },
      {
        "name": "Пляж Джуно (Канада)",
        "lat": 49.338,
        "lon": -0.449,
        "kind": "fort",
        "labelPos": "top"
      },
      {
        "name": "Пляж Сорд (Брит.)",
        "lat": 49.295,
        "lon": -0.273,
        "kind": "fort",
        "labelPos": "right"
      },
      {
        "name": "Шербур",
        "lat": 49.633,
        "lon": -1.622,
        "kind": "city",
        "labelPos": "left"
      },
      {
        "name": "Сен-Ло",
        "lat": 49.115,
        "lon": -1.09,
        "kind": "city",
        "labelPos": "left"
      },
      {
        "name": "Кан",
        "lat": 49.182,
        "lon": -0.37,
        "kind": "capital",
        "labelPos": "right"
      },
      {
        "name": "Авранш",
        "lat": 48.685,
        "lon": -1.356,
        "kind": "city",
        "labelPos": "left"
      },
      {
        "name": "Фалез",
        "lat": 48.896,
        "lon": -0.198,
        "kind": "city",
        "labelPos": "right"
      }
    ],
    "phases": [
      {
        "id": "nm_p1",
        "shortTitle": "День «Д» — высадка",
        "initiative": "allies",
        "initiativeLabel": "Высадка союзников",
        "title": "Фаза 1: День «Д» — воздушный и морской десант (06.06.1944)",
        "dateRange": "6 июня 1944",
        "center": [
          49.32,
          -0.78
        ],
        "zoom": 9,
        "summary": "В ночь на 6 июня 23 тыс. американских и британских парашютистов высаживаются на флангах Нормандии, а с рассветом 130 тыс. десантников штурмуют 5 пляжей Атлантического вала. Самые кровопролитные бои разгораются на секторе «Омаха».",
        "landmarks": [
          {
            "name": "Пляж Юта (США)",
            "lat": 49.415,
            "lon": -1.175,
            "kind": "fort",
            "labelPos": "bottom"
          },
          {
            "name": "Пляж Омаха (США)",
            "lat": 49.369,
            "lon": -0.878,
            "kind": "fort",
            "labelPos": "bottom"
          },
          {
            "name": "Пляж Голд (Брит.)",
            "lat": 49.344,
            "lon": -0.57,
            "kind": "fort",
            "labelPos": "bottom"
          },
          {
            "name": "Пляж Джуно (Канада)",
            "lat": 49.338,
            "lon": -0.449,
            "kind": "fort",
            "labelPos": "top"
          },
          {
            "name": "Пляж Сорд (Брит.)",
            "lat": 49.295,
            "lon": -0.273,
            "kind": "fort",
            "labelPos": "right"
          },
          {
            "name": "Шербур",
            "lat": 49.633,
            "lon": -1.622,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Сен-Ло",
            "lat": 49.115,
            "lon": -1.09,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Кан",
            "lat": 49.182,
            "lon": -0.37,
            "kind": "capital",
            "labelPos": "right"
          }
        ],
        "frontlines": [
          {
            "style": "allies",
            "leftSide": "allies",
            "rightSide": "axis",
            "label": "Плацдармы Дня «Д» к вечеру 6 июня (Шербур ещё у вермахта)",
            "coords": [
              [
                50.1,
                -1.46
              ],
              [
                49.72,
                -1.42
              ],
              [
                49.48,
                -1.4
              ],
              [
                49.35,
                -1.4
              ],
              [
                49.32,
                -1.15
              ],
              [
                49.3,
                -0.88
              ],
              [
                49.26,
                -0.55
              ],
              [
                49.24,
                -0.35
              ],
              [
                49.26,
                -0.18
              ],
              [
                49.5,
                -0.02
              ],
              [
                50,
                0.35
              ]
            ]
          }
        ],
        "arrows": [
          {
            "type": "airborne",
            "side": "allies",
            "kind": "airborne",
            "unitId": "nm_ab_us_1",
            "label": "82-я и 101-я ВДД США (Сент-Мер-Эглиз)",
            "coords": [
              [
                49.76,
                -1.36
              ],
              [
                49.5,
                -1.3
              ]
            ]
          },
          {
            "type": "amphibious",
            "side": "allies",
            "kind": "amphibious",
            "unitId": "nm_1us_1",
            "label": "Десанты США: «Юта» и «Омаха»",
            "coords": [
              [
                49.7,
                -1.04
              ],
              [
                49.42,
                -1.14
              ]
            ]
          },
          {
            "type": "amphibious",
            "side": "allies",
            "kind": "amphibious",
            "unitId": "nm_2uk_1",
            "label": "Англо-канадские десанты: «Голд», «Джуно», «Сорд»",
            "coords": [
              [
                49.68,
                -0.52
              ],
              [
                49.35,
                -0.5
              ]
            ]
          },
          {
            "type": "airborne",
            "side": "allies",
            "kind": "airborne",
            "unitId": "nm_2uk_1",
            "label": "6-я ВДД Британии (мост Пегас)",
            "coords": [
              [
                49.6,
                -0.14
              ],
              [
                49.26,
                -0.26
              ]
            ]
          }
        ],
        "units": [
          {
            "id": "nm_1us_1",
            "name": "1-я армия США («Юта» и «Омаха»)",
            "side": "allies",
            "kind": "infantry",
            "lat": 49.49,
            "lon": -0.88,
            "labelPos": "top",
            "shortName": "1-я армия США",
            "commander": "ген.-лейт. О. Брэдли",
            "strength": "1-я, 4-я, 29-я пехотные дивизии, рейнджеры на Пуэнт-дю-Ок",
            "mission": "Прорвать укрепления береговых утёсов «Омахи» и соединить западные плацдармы."
          },
          {
            "id": "nm_ab_us_1",
            "name": "82-я и 101-я воздушно-десантные дивизии",
            "side": "allies",
            "kind": "airborne",
            "lat": 49.44,
            "lon": -1.3,
            "labelPos": "left",
            "shortName": "82-я и 101-я ВДД США",
            "commander": "М. Риджуэй, М. Тейлор",
            "strength": "~13 100 парашютистов и планеристов",
            "mission": "Захватить переправы и выходы с пляжа «Юта» в районе Сент-Мер-Эглиз и Карантана."
          },
          {
            "id": "nm_2uk_1",
            "name": "2-я британская и 3-я канадская («Голд/Джуно/Сорд»)",
            "side": "allies",
            "kind": "infantry",
            "lat": 49.48,
            "lon": -0.34,
            "labelPos": "top",
            "shortName": "2-я брит. и 3-я канад. А",
            "commander": "ген.-лейт. М. Демпси",
            "strength": "50-я, 3-я британские и 3-я канадская дивизии, бронетехника «Hobart’s Funnies»",
            "mission": "Продвинуться вглубь к Байё и городу Кан."
          },
          {
            "id": "nm_7a_1",
            "name": "7-я армия вермахта (Атлантический вал)",
            "side": "axis",
            "kind": "infantry",
            "lat": 49.02,
            "lon": -0.96,
            "labelPos": "bottom",
            "commander": "ген.-полк. Ф. Дольман",
            "strength": "352-я, 709-я, 716-я пехотные дивизии",
            "mission": "Сбросить десант в море (скована дезинформацией «Фортитьюд» у Па-де-Кале и ударом авиации)."
          },
          {
            "id": "nm_21pz_1",
            "name": "21-я танковая дивизия и 12-я ТД СС",
            "side": "axis",
            "kind": "armor",
            "lat": 49.08,
            "lon": -0.22,
            "labelPos": "right",
            "shortName": "21-я ТД и 12-я ТД СС",
            "commander": "Э. Фойхтингер, Ф. Витт",
            "strength": "~270 танков в районе Кана",
            "mission": "Единственная танковая контратака Дня «Д» в коридоре между пляжами «Сорд» и «Джуно»."
          }
        ]
      },
      {
        "id": "nm_p2",
        "shortTitle": "Шербур и бои за Кан",
        "initiative": "allies",
        "initiativeLabel": "Расширение плацдарма",
        "title": "Фаза 2: Бои в бокаже, взятие Шербура и сражение за Кан (07.06 — 18.07.1944)",
        "dateRange": "7 июня — 18 июля 1944",
        "center": [
          49.3,
          -0.92
        ],
        "zoom": 9,
        "summary": "Союзники объединяют плацдармы и создают искусственные гавани «Малберри». 1-я армия США отсекает полуостров Котантен и 27 июня берёт порт Шербур, но британцы Монтгомери вязнут в упорных танковых боях с элитными корпусами СС вокруг Кана.",
        "landmarks": [
          {
            "name": "Пляж Юта (США)",
            "lat": 49.415,
            "lon": -1.175,
            "kind": "fort",
            "labelPos": "bottom"
          },
          {
            "name": "Пляж Омаха (США)",
            "lat": 49.369,
            "lon": -0.878,
            "kind": "fort",
            "labelPos": "top"
          },
          {
            "name": "Пляж Голд (Брит.)",
            "lat": 49.344,
            "lon": -0.57,
            "kind": "fort",
            "labelPos": "bottom"
          },
          {
            "name": "Пляж Джуно (Канада)",
            "lat": 49.338,
            "lon": -0.449,
            "kind": "fort",
            "labelPos": "top"
          },
          {
            "name": "Пляж Сорд (Брит.)",
            "lat": 49.295,
            "lon": -0.273,
            "kind": "fort",
            "labelPos": "top"
          },
          {
            "name": "Шербур",
            "lat": 49.633,
            "lon": -1.622,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Сен-Ло",
            "lat": 49.115,
            "lon": -1.09,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Кан",
            "lat": 49.182,
            "lon": -0.37,
            "kind": "capital",
            "labelPos": "right"
          }
        ],
        "frontlines": [
          {
            "style": "allies",
            "leftSide": "allies",
            "rightSide": "axis",
            "label": "Сплошной нормандский плацдарм к середине июля",
            "coords": [
              [
                49.65,
                -2.8
              ],
              [
                49.32,
                -1.85
              ],
              [
                49.22,
                -1.55
              ],
              [
                49.14,
                -1.18
              ],
              [
                49.13,
                -0.75
              ],
              [
                49.17,
                -0.36
              ],
              [
                49.2,
                -0.08
              ],
              [
                49.35,
                0.12
              ],
              [
                49.95,
                0.85
              ]
            ]
          }
        ],
        "arrows": [
          {
            "type": "allies_attack",
            "side": "allies",
            "kind": "attack",
            "unitId": "nm_7corps_2",
            "label": "Бросок 7-го корпуса США на Шербур",
            "coords": [
              [
                49.38,
                -1.28
              ],
              [
                49.54,
                -1.55
              ],
              [
                49.63,
                -1.62
              ]
            ]
          },
          {
            "type": "allies_attack",
            "side": "allies",
            "kind": "attack",
            "unitId": "nm_21ag_2",
            "label": "Британские операции «Эпсом» и «Гудвуд» у Кана",
            "coords": [
              [
                49.31,
                -0.46
              ],
              [
                49.18,
                -0.37
              ]
            ]
          }
        ],
        "units": [
          {
            "id": "nm_7corps_2",
            "name": "7-й корпус США (Шербур)",
            "side": "allies",
            "kind": "infantry",
            "lat": 49.58,
            "lon": -1.42,
            "labelPos": "right",
            "commander": "ген.-майор Дж. Л. Коллинз",
            "strength": "4-я, 9-я, 79-я пехотные дивизии",
            "mission": "Отрезать Котантен и штурмом овладеть глубоководным портом Шербур."
          },
          {
            "id": "nm_1us_2",
            "name": "1-я армия США (под Сен-Ло)",
            "side": "allies",
            "kind": "infantry",
            "lat": 49.24,
            "lon": -1.28,
            "labelPos": "left",
            "commander": "О. Брэдли",
            "strength": "Накопление свыше 600 тыс. солдат в густых живых изгородях бокажа",
            "mission": "Овладеть высотами у Сен-Ло как трамплином для прорыва."
          },
          {
            "id": "nm_21ag_2",
            "name": "2-я британская и 1-я канадская армии",
            "side": "allies",
            "kind": "armor",
            "lat": 49.28,
            "lon": -0.1,
            "labelPos": "right",
            "shortName": "2-я брит. и 1-я канад. А",
            "commander": "Б. Монтгомери, М. Демпси",
            "strength": "Британские и канадские бронетанковые дивизии",
            "mission": "Сковать главные танковые резервы немцев у Кана и захватить город."
          },
          {
            "id": "nm_pzw_2",
            "name": "Танковая группа «Запад» (корпуса СС)",
            "side": "axis",
            "kind": "armor",
            "lat": 49.02,
            "lon": -0.38,
            "labelPos": "bottom",
            "shortName": "ТГр «Запад» (СС)",
            "commander": "Г. Эбербах, З. Дитрих",
            "strength": "1-й и 2-й ТК СС (~600 танков на узком фронте у Кана)",
            "mission": "Не допустить прорыва британцев на равнину за Каном."
          },
          {
            "id": "nm_7a_2",
            "name": "7-я армия (оборона Котантена и Сен-Ло)",
            "side": "axis",
            "kind": "infantry",
            "lat": 48.96,
            "lon": -1.08,
            "labelPos": "bottom",
            "commander": "оберстгруппенф. П. Хауссер",
            "strength": "Истощённые парашютные и пехотные дивизии",
            "mission": "Сдерживать американцев в лабиринте живых изгородей бокажа."
          }
        ]
      },
      {
        "id": "nm_p3",
        "shortTitle": "Прорыв «Кобра»",
        "initiative": "allies",
        "initiativeLabel": "Прорыв союзников на оперативный простор",
        "title": "Фаза 3: Операция «Кобра» — прорыв фронта у Сен-Ло (25.07 — 06.08.1944)",
        "dateRange": "25 июля — 6 августа 1944",
        "center": [
          48.88,
          -0.78
        ],
        "zoom": 8,
        "summary": "После ковровой бомбардировки позиций у Сен-Ло танковые дивизии 1-й армии США прорывают фронт («Кобра»). Введенная в прорыв 1 августа 3-я армия Джорджа Паттона устремляется через «горлышко» у Авранша в Бретань и на восток; попытка немецкого контрудара у Мортена терпит неудачу.",
        "landmarks": [
          {
            "name": "Шербур",
            "lat": 49.633,
            "lon": -1.622,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Сен-Ло",
            "lat": 49.115,
            "lon": -1.09,
            "kind": "city",
            "labelPos": "top"
          },
          {
            "name": "Кан",
            "lat": 49.182,
            "lon": -0.37,
            "kind": "capital",
            "labelPos": "right"
          },
          {
            "name": "Авранш",
            "lat": 48.685,
            "lon": -1.356,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Фалез",
            "lat": 48.896,
            "lon": -0.198,
            "kind": "city",
            "labelPos": "right"
          }
        ],
        "frontlines": [
          {
            "style": "allies",
            "leftSide": "allies",
            "rightSide": "axis",
            "label": "Прорыв у Авранша и выход на Майен к 6 августа",
            "coords": [
              [
                47.9,
                -3.95
              ],
              [
                48.05,
                -2.05
              ],
              [
                48.12,
                -1.15
              ],
              [
                48.18,
                -0.58
              ],
              [
                48.55,
                -0.96
              ],
              [
                48.88,
                -0.75
              ],
              [
                49.05,
                -0.35
              ],
              [
                49.22,
                -0.05
              ],
              [
                49.45,
                0.15
              ],
              [
                50.25,
                0.85
              ]
            ]
          }
        ],
        "arrows": [
          {
            "type": "allies_attack",
            "side": "allies",
            "kind": "attack",
            "unitId": "nm_1us_3",
            "label": "Операция «Кобра»: прорыв от Сен-Ло на Авранш",
            "coords": [
              [
                49.12,
                -1.14
              ],
              [
                48.88,
                -1.28
              ],
              [
                48.68,
                -1.35
              ]
            ]
          },
          {
            "type": "allies_attack",
            "side": "allies",
            "kind": "attack",
            "unitId": "nm_3us_3",
            "label": "Рывок 3-й армии Паттона через Авранш к Майену и Ле-Ману",
            "coords": [
              [
                48.66,
                -1.32
              ],
              [
                48.32,
                -1.08
              ],
              [
                48.2,
                -0.6
              ]
            ]
          },
          {
            "type": "axis_attack",
            "side": "axis",
            "kind": "counterattack",
            "unitId": "nm_mortain_3",
            "label": "Контрудар у Мортена (операция «Люттих»)",
            "coords": [
              [
                48.66,
                -0.76
              ],
              [
                48.64,
                -1.04
              ]
            ]
          }
        ],
        "units": [
          {
            "id": "nm_1us_3",
            "name": "1-я армия США (прорыв у Сен-Ло)",
            "side": "allies",
            "kind": "armor",
            "lat": 48.96,
            "lon": -1.36,
            "labelPos": "left",
            "commander": "ген. К. Ходжес / О. Брэдли",
            "strength": "2-я и 3-я бронетанковые дивизии, 7-й и 8-й корпуса",
            "mission": "Сокрушить левое крыло немецкой 7-й армии."
          },
          {
            "id": "nm_3us_3",
            "name": "3-я армия США (марш через Авранш)",
            "side": "allies",
            "kind": "armor",
            "lat": 48.36,
            "lon": -1.32,
            "labelPos": "left",
            "commander": "ген.-лейт. Дж. Паттон",
            "strength": "4-я и 6-я бронетанковые дивизии, 15-й и 20-й корпуса",
            "mission": "Использовать брешь у Авранша для стремительного обхода немецких армий с юга."
          },
          {
            "id": "nm_mortain_3",
            "name": "Контрудар у Мортена (операция «Люттих»)",
            "side": "axis",
            "kind": "armor",
            "lat": 48.66,
            "lon": -0.62,
            "labelPos": "right",
            "shortName": "Контрудар у Мортена",
            "commander": "Г. фон Клюге",
            "strength": "47-й танковый корпус (~180 танков)",
            "mission": "По приказу Гитлера перерезать коридор у Авранша (остановлен 30-й сд США и истребителями «Тайфун»)."
          }
        ]
      },
      {
        "id": "nm_p4",
        "shortTitle": "Фалезский котёл и Париж",
        "initiative": "allies",
        "initiativeLabel": "Окружение и освобождение Парижа",
        "title": "Фаза 4: Фалезский котёл и освобождение Парижа (07.08 — 25.08.1944)",
        "dateRange": "7 — 25 августа 1944",
        "center": [
          48.88,
          0.25
        ],
        "zoom": 8,
        "summary": "Пока Паттон поворачивает от Ле-Мана на север к Аржантану, канадцы и поляки наступают с севера от Кана на Фалез. В Фалезском мешке оказывается окружённой и уничтоженной значительная часть группы армий «Б». 25 августа 2-я французская бронетанковая дивизия Леклерка входит в Париж.",
        "landmarks": [
          {
            "name": "Сен-Ло",
            "lat": 49.115,
            "lon": -1.09,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Кан",
            "lat": 49.182,
            "lon": -0.37,
            "kind": "capital",
            "labelPos": "left"
          },
          {
            "name": "Авранш",
            "lat": 48.685,
            "lon": -1.356,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Фалез",
            "lat": 48.896,
            "lon": -0.198,
            "kind": "city",
            "labelPos": "left"
          },
          {
            "name": "Париж",
            "lat": 48.856,
            "lon": 2.352,
            "kind": "capital",
            "labelPos": "bottom"
          }
        ],
        "frontlines": [
          {
            "style": "allies",
            "leftSide": "axis",
            "rightSide": "allies",
            "label": "Выход союзников к Сене и освобождение Парижа",
            "coords": [
              [
                50.45,
                -0.55
              ],
              [
                49.65,
                0.25
              ],
              [
                49.5,
                0.42
              ],
              [
                49.1,
                1.4
              ],
              [
                48.88,
                2.48
              ],
              [
                48.3,
                2.62
              ],
              [
                47.15,
                2.95
              ]
            ]
          }
        ],
        "pockets": [
          {
            "label": "Фалезский котёл (~50 тыс. пленных)",
            "side": "axis",
            "trappedSide": "axis",
            "encirclerSide": "allies",
            "coords": [
              [
                48.92,
                -0.25
              ],
              [
                48.88,
                0.16
              ],
              [
                48.72,
                0.14
              ],
              [
                48.75,
                -0.22
              ]
            ]
          }
        ],
        "arrows": [
          {
            "type": "allies_attack",
            "side": "allies",
            "kind": "attack",
            "unitId": "nm_1ca_4",
            "label": "1-я канадская армия и 1-я польская ТД на Фалез",
            "coords": [
              [
                49.16,
                -0.35
              ],
              [
                48.94,
                -0.2
              ],
              [
                48.82,
                -0.04
              ]
            ]
          },
          {
            "type": "allies_attack",
            "side": "allies",
            "kind": "attack",
            "unitId": "nm_15us_4",
            "label": "Паттон: удар с юга к Аржантану и Сене",
            "coords": [
              [
                48.18,
                -0.1
              ],
              [
                48.72,
                -0.04
              ]
            ]
          },
          {
            "type": "allies_attack",
            "side": "allies",
            "kind": "attack",
            "unitId": "nm_15us_4",
            "label": "2-я французская ТД на Париж",
            "coords": [
              [
                48.56,
                0.44
              ],
              [
                48.85,
                2.32
              ]
            ]
          }
        ],
        "units": [
          {
            "id": "nm_1ca_4",
            "name": "1-я канадская армия и 1-я польская ТД",
            "side": "allies",
            "kind": "armor",
            "lat": 49.06,
            "lon": 0.12,
            "labelPos": "right",
            "shortName": "1-я канад. А и 1-я пол. ТД",
            "commander": "Г. Крерар, С. Мачек",
            "strength": "4-я канадская и 1-я польская бронетанковые дивизии",
            "mission": "Замкнуть северную клешню Фалезского котла на высоте у Шамбуа."
          },
          {
            "id": "nm_15us_4",
            "name": "15-й корпус 3-й армии США и 2-я фр. ТД",
            "side": "allies",
            "kind": "armor",
            "lat": 48.52,
            "lon": 0.3,
            "labelPos": "bottom",
            "shortName": "15-й К США и 2-я фр. ТД",
            "commander": "У. Хейслип, Ф. Леклерк",
            "strength": "Французская 2-я и американская 5-я бронетанковые дивизии",
            "mission": "Замкнуть Фалезский мешок с юга и устремиться к Парижу."
          },
          {
            "id": "nm_agb_4",
            "name": "Окружённые 7-я армия и 5-я ТА в Фалезе",
            "side": "axis",
            "kind": "armor",
            "lat": 48.8,
            "lon": 0,
            "labelPos": "right",
            "shortName": "7-я А и 5-я ТА в котле",
            "commander": "П. Хауссер, В. Модель",
            "strength": "Остатки 14 дивизий под непрерывными ударами авиации",
            "mission": "Прорыв на восток через «коридор смерти» у Сен-Ламбера и отход за Сену."
          }
        ]
      }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = BATTLE; }
  root.WW2_TACTICAL = root.WW2_TACTICAL || {};
  root.WW2_TACTICAL.TACTICAL_BATTLES = root.WW2_TACTICAL.TACTICAL_BATTLES || {};
  root.WW2_TACTICAL.TACTICAL_BATTLES[BATTLE.id] = BATTLE;
})(typeof window !== 'undefined' ? window : globalThis);
