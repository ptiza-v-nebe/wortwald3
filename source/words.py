"""
words.py - Wortwald 3: Vorstellung (introducing yourself).

Exactly the lexicon of "Das Thema 1. Wortschatz – Vorstellung", nothing more.
Phrases count as one "word": they are born, kept in the book and repeated like words.

A word:
  de     - German as it is said ("Guten Morgen!")
  ru     - Russian meaning
  art    - der / die / das for nouns, None otherwise
  pl     - plural of a noun
  forms  - other forms that count as this word
  icon   - picture
  feel   - the moment it is born (what you see, hear, feel)
  ex     - an example in German
  exru   - the example in Russian
  ch     - chapter
"""

HAT_COLORS = {"der": (70, 130, 230), "die": (225, 70, 80), "das": (80, 180, 100), None: (250, 214, 96)}
W = {}


def w(key, de, ru, ch, icon=None, art=None, feel="", ex="", exru="", pl=None, forms=None):
    W[key] = dict(key=key, de=de, ru=ru, art=art, icon=icon or key, feel=feel, ex=ex, exru=exru, ch=ch, pl=pl, forms=forms or [])


# --- 1. Guten Morgen! - greetings through the day ----------------------------------------
w("guten_morgen", "Guten Morgen!", "доброе утро", 1, "sunrise",
  feel="Солнце только встаёт. Пахнет кофе, на подоконнике щурится свет.", ex="Guten Morgen, Funke!", exru="Доброе утро, Искорка!")
w("hallo", "Hallo!", "привет (Hallo, Hi)", 1, "wave", forms=["Hi"],
  feel="Ты машешь рукой через улицу. Так здороваются с кем угодно и когда угодно.", ex="Hallo, Jonas! Hi!", exru="Привет, Йонас! Привет!")
w("guten_tag", "Guten Tag!", "добрый день", 1, "sun",
  feel="Полдень. Солнце прямо над головой, тени короткие, улица шумит.", ex="Guten Tag, Frau Post!", exru="Добрый день, фрау Пост!")
w("guten_abend", "Guten Abend!", "добрый вечер", 1, "sunset",
  feel="Небо розовеет, в окнах зажигается свет. День устал.", ex="Guten Abend, Herr Wolf!", exru="Добрый вечер, господин Вольф!")
w("gute_nacht", "Gute Nacht!", "спокойной ночи", 1, "moon",
  feel="Темно, тихо, глаза слипаются. Это не «здравствуй», это «я иду спать».", ex="Gute Nacht, Funke!", exru="Спокойной ночи, Искорка!")
w("tschuess", "Tschüss!", "пока", 1, "byehand",
  feel="Короткий взмах рукой другу. Легко, на бегу.", ex="Tschüss, Jonas!", exru="Пока, Йонас!")
w("auf_wiedersehen", "Auf Wiedersehen!", "до свидания", 1, "bow",
  feel="Ты слегка киваешь взрослому соседу. Вежливо, по-взрослому.", ex="Auf Wiedersehen, Frau Iwanowa!", exru="До свидания, фрау Иванова!")
w("bis_bald", "Bis bald!", "до скорого", 1, "soon",
  feel="Ты уходишь, но уже знаешь, что скоро вернёшься.", ex="Tschüss, bis bald!", exru="Пока, до скорого!")

# --- 2. Entschuldigung! - small polite words ----------------------------------------------
w("entschuldigung", "Entschuldigung!", "извините", 2, "oops",
  feel="Ты врезаешься в кого-то плечом, и слово само вылетает.", ex="Entschuldigung! Wo ist die Post?", exru="Извините! Где почта?")
w("danke", "Danke!", "спасибо (Danke schön, Vielen Dank)", 2, "thanks", forms=["Danke schön!", "Vielen Dank!"],
  feel="Тебе придержали дверь. Тепло в груди, и хочется отблагодарить.", ex="Danke schön! Vielen Dank!", exru="Большое спасибо! Огромное спасибо!")
w("ja", "ja", "да", 2, "yes",
  feel="Голова сама кивает: вверх-вниз.", ex="Ja, gern!", exru="Да, с удовольствием!")
w("nein", "nein", "нет", 2, "no",
  feel="Голова мотает из стороны в сторону.", ex="Nein, danke.", exru="Нет, спасибо.")
w("und", "und", "и", 2, "plus",
  feel="Одно письмо в одну руку, другое в другую. Вместе.", ex="Olga und Pierre", exru="Ольга и Пьер")
w("oder", "oder", "или", 2, "or",
  feel="Две двери. Ты стоишь посередине и выбираешь.", ex="Kaffee oder Tee?", exru="Кофе или чай?")
w("aber", "aber", "но", 2, "but",
  feel="Всё шло хорошо… но! Брови поднимаются.", ex="Ich bin müde, aber froh.", exru="Я устал, но рад.")
w("auch", "auch", "тоже, также", 2, "also",
  feel="Ты показываешь на себя: и я тоже!", ex="Ich auch!", exru="Я тоже!")
w("keine_ahnung", "Keine Ahnung!", "без понятия!", 2, "shrug",
  feel="Плечи сами взлетают вверх, руки разводятся.", ex="Wo ist Theo? — Keine Ahnung!", exru="Где Тео? — Без понятия!")
w("tut_mir_leid", "Tut mir leid.", "мне жаль", 2, "sorry",
  feel="Ладонь ложится на сердце. Тебе правда жаль.", ex="Tut mir leid, ich weiß es nicht.", exru="Мне жаль, я не знаю.")

# --- 3. Wer ist das? - question words ------------------------------------------------------
w("wer", "Wer?", "кто?", 3, "who", feel="В дверь стучат. Кто там?", ex="Wer ist das?", exru="Кто это?")
w("wie", "Wie?", "как?", 3, "how", feel="Ты разводишь руками: а как это?", ex="Wie heißt du?", exru="Как тебя зовут?")
w("wo", "Wo?", "где?", 3, "pin", feel="Ты крутишь головой по сторонам: где же?", ex="Wo ist die Post?", exru="Где почта?")
w("wann", "Wann?", "когда?", 3, "when", feel="Ты смотришь на часы и ждёшь.", ex="Wann ist das Fest?", exru="Когда праздник?")
w("woher", "Woher?", "откуда?", 3, "from", feel="Ты оглядываешься на дорогу, по которой пришёл.", ex="Woher kommst du?", exru="Откуда ты?")
w("was", "Was?", "что?", 3, "what", feel="Перед тобой непонятная штука. Ты тычешь в неё пальцем.", ex="Was ist das?", exru="Что это?")
w("was_ist_das", "Was ist das?", "что это?", 3, "whatbox",
  feel="Посылка шуршит и пахнет апельсинами. Что там?", ex="Was ist das? — Das ist ein Brief.", exru="Что это? — Это письмо.")
w("wer_ist_das", "Wer ist das?", "кто это?", 3, "whoframe",
  feel="На стене фотография. Чьё-то улыбающееся лицо.", ex="Wer ist das? — Das ist Jonas.", exru="Кто это? — Это Йонас.")
w("sohn", "Das ist mein Sohn.", "это мой сын", 3, "son", art=None,
  feel="Фрау Пост обнимает мальчика за плечи. Гордо и нежно.", ex="Das ist mein Sohn Jonas.", exru="Это мой сын Йонас.")

# --- 4. Mein Name ist... - names -------------------------------------------------------------
w("name", "Name", "имя (имя и фамилия)", 4, "nametag", art="der", pl="Namen",
  feel="Табличка на двери. Буквы, которые и есть человек.", ex="Mein Name ist Olga Iwanowa.", exru="Меня зовут Ольга Иванова.")
w("vorname", "Vorname", "имя", 4, "firstname", art="der", pl="Vornamen",
  feel="Так тебя зовут друзья. Первое, что слышишь утром.", ex="Mein Vorname ist Olga.", exru="Моё имя — Ольга.")
w("nachname", "Nachname", "фамилия (Familienname)", 4, "lastname", art="der", pl="Nachnamen", forms=["Familienname"],
  feel="Так тебя записывают в документах. Одна на всю семью.", ex="Mein Nachname ist Iwanowa.", exru="Моя фамилия — Иванова.")
w("heissen", "heißen", "зваться", 4, "callname", forms=["heiße", "heißt"],
  feel="Тебя окликают по имени, и ты сразу оборачиваешься.", ex="Ich heiße Mika.", exru="Меня зовут Мика.")
w("mein_name_ist", "Mein Name ist …", "моё имя …", 4, "metag",
  feel="Ты кладёшь ладонь на грудь и говоришь своё имя. Чуть-чуть торжественно.", ex="Mein Name ist Pierre Dubois.", exru="Меня зовут Пьер Дюбуа.")
w("q_heisst", "Wie heißt du?", "как тебя зовут?", 4, "askname",
  feel="Ты улыбаешься новому человеку и чуть наклоняешь голову.", ex="Wie heißt du? — Ich heiße Lena.", exru="Как тебя зовут? — Меня зовут Лена.")
w("q_nachname", "Was ist dein Nachname?", "какая у тебя фамилия?", 4, "asklast",
  feel="Почтальонше нужна фамилия: без неё письмо не дойдёт.", ex="Was ist dein Nachname? — Huber.", exru="Какая у тебя фамилия? — Хубер.")
w("angenehm", "Angenehm!", "приятно (познакомиться)", 4, "shake",
  feel="Тёплое рукопожатие. Человек новый, а уже приятный.", ex="Ich heiße Olga. — Angenehm!", exru="Меня зовут Ольга. — Очень приятно!")
w("freut_mich", "Freut mich, Sie kennenzulernen!", "рад знакомству!", 4, "shake2", forms=["Freut mich!"],
  feel="Длинная вежливая фраза, как поклон. Для взрослых и важных.", ex="Freut mich, Sie kennenzulernen!", exru="Рад с вами познакомиться!")

# --- 5. Woher kommst du? - countries --------------------------------------------------------
w("land", "Land", "страна", 5, "globe", art="das", pl="Länder",
  feel="Большая карта на стене почты. Пёстрые пятна, у каждого свои границы.", ex="Das Land ist groß.", exru="Страна большая.")
w("stadt", "Stadt", "город", 5, "town", art="die", pl="Städte",
  feel="Точка на карте, а в ней тысячи окон и улиц.", ex="Wien ist eine Stadt.", exru="Вена — это город.")
w("deutschland", "Deutschland", "Германия", 5, "flag_de",
  feel="Чёрный, красный, золотой. Флажок на карте прямо там, где ты сейчас.", ex="Ich komme aus Deutschland.", exru="Я из Германии.")
w("oesterreich", "Österreich", "Австрия", 5, "flag_at",
  feel="Красный, белый, красный. Горы, вальс и пирожные.", ex="Lena kommt aus Österreich.", exru="Лена из Австрии.")
w("schweiz", "die Schweiz", "Швейцария", 5, "flag_ch",
  feel="Белый крест на красном. Сыр, часы и горы. Говорят «aus der Schweiz».", ex="Pierre kommt aus der Schweiz.", exru="Пьер из Швейцарии.")
w("russland", "Russland", "Россия", 5, "flag_ru",
  feel="Белый, синий, красный. Очень-очень далеко на восток.", ex="Olga kommt aus Russland.", exru="Ольга из России.")
w("kommen_aus", "kommen aus …", "быть родом из …", 5, "from2", forms=["aus", "komme", "kommst", "kommt"],
  feel="Ты закрываешь глаза и видишь место, где вырос.", ex="Ich komme aus Russland.", exru="Я из России.")
w("q_woher", "Woher kommst du?", "откуда ты родом?", 5, "askfrom",
  feel="Ты слышишь акцент и тебе интересно: откуда же этот человек?", ex="Woher kommst du? — Aus Österreich.", exru="Откуда ты? — Из Австрии.")

# --- 6. Wo wohnst du? - addresses ------------------------------------------------------------
w("wohnen", "wohnen in …", "жить в … (wohnen, leben)", 6, "home", forms=["wohne", "wohnst", "wohnt", "leben", "lebe", "lebt"],
  feel="Своя кровать, своя кружка, свой ключ в кармане. Здесь ты живёшь.", ex="Ich wohne in Satzstadt.", exru="Я живу в Сацштадте.")
w("in", "in", "в", 6, "inbox",
  feel="Письмо скользит внутрь ящика. Внутри.", ex="Ich wohne in der Hauptstraße.", exru="Я живу на Хауптштрассе.")
w("strasse", "Straße", "улица", 6, "street", art="die", pl="Straßen",
  feel="Длинная мостовая, дома по обе стороны, табличка на углу.", ex="Ich wohne in der Hauptstraße.", exru="Я живу на Главной улице.")
w("hausnummer", "Hausnummer", "номер дома", 6, "housenum", art="die", pl="Hausnummern",
  feel="Цифра над дверью, синяя табличка с белыми цифрами.", ex="Meine Hausnummer ist 17.", exru="Мой номер дома — 17.")
w("handynummer", "Handynummer", "номер мобильного", 6, "phone", art="die", pl="Handynummern",
  feel="Телефон вибрирует в кармане. Цифры, по которым тебя найдут.", ex="Meine Handynummer ist 0176 123 456.", exru="Мой номер мобильного — 0176 123 456.")
w("adresse", "Adresse", "адрес", 6, "envelope", art="die", pl="Adressen",
  feel="Всё, что пишут на конверте, чтобы письмо нашло дом.", ex="Meine Adresse ist Hauptstraße 17.", exru="Мой адрес — Хауптштрассе, 17.")
w("postleitzahl", "Postleitzahl", "почтовый индекс", 6, "plz", art="die", pl="Postleitzahlen",
  feel="Пять цифр в углу конверта. Почта читает их первыми.", ex="Die Postleitzahl ist 20251.", exru="Почтовый индекс — 20251.")
w("mein", "mein, meine", "мой, моя (мои)", 6, "mine", forms=["meine", "mein"],
  feel="Ты прижимаешь к себе свою вещь: моё!", ex="mein Name, meine Adresse", exru="моё имя, мой адрес")
w("dein", "dein, deine", "твой, твоя (твои)", 6, "yours", forms=["deine", "dein"],
  feel="Ты протягиваешь вещь другому: держи, это твоё.", ex="Was ist deine Adresse?", exru="Какой у тебя адрес?")

# --- 7. Welche Sprachen sprichst du? - languages --------------------------------------------
w("sprache", "Sprache", "язык", 7, "speech", art="die", pl="Sprachen",
  feel="Звуки, которые складываются в смысл. У каждой страны свои.", ex="Deutsch ist eine Sprache.", exru="Немецкий — это язык.")
w("muttersprache", "Muttersprache", "родной язык", 7, "heartspeech", art="die",
  feel="Язык, на котором тебе пела мама. На нём ты думаешь, когда устал.", ex="Meine Muttersprache ist Russisch.", exru="Мой родной язык — русский.")
w("ein_bisschen", "ein bisschen", "немного", 7, "pinch",
  feel="Большой и указательный палец почти сомкнуты: вот столечко.", ex="Ich spreche ein bisschen Deutsch.", exru="Я немного говорю по-немецки.")
w("deutsch", "Deutsch", "немецкий", 7, "lang_de",
  feel="Тот самый язык, ради которого ты здесь.", ex="Ich lerne Deutsch.", exru="Я учу немецкий.")
w("englisch", "Englisch", "английский", 7, "lang_en",
  feel="Его понимают почти везде. Hello!", ex="Herr Wolf spricht Englisch.", exru="Господин Вольф говорит по-английски.")
w("franzoesisch", "Französisch", "французский", 7, "lang_fr",
  feel="Мягкий, картавый, как будто поют. Bonjour!", ex="Pierre spricht Französisch.", exru="Пьер говорит по-французски.")
w("russisch", "Russisch", "русский", 7, "lang_ru",
  feel="Родной и тёплый. Его ты узнаешь из тысячи.", ex="Olga spricht Russisch.", exru="Ольга говорит по-русски.")
w("spanisch", "Spanisch", "испанский", 7, "lang_es", forms=["spreche", "sprichst", "spricht", "sprechen"],
  feel="Быстрый, солнечный, с барабанной дробью. ¡Hola!", ex="Ich spreche Spanisch.", exru="Я говорю по-испански.")
w("q_sprachen", "Welche Sprachen sprichst du?", "на каких языках ты говоришь?", 7, "asklang",
  feel="Ты слышишь, как сосед говорит по телефону на непонятном языке. Любопытно!", ex="Welche Sprachen sprichst du? — Deutsch und Englisch.", exru="На каких языках ты говоришь? — На немецком и английском.")
w("q_lange", "Wie lange lernst du Deutsch?", "как долго ты учишь немецкий?", 7, "askhowlong", forms=["lernen", "lerne", "lernst"],
  feel="Ты вспоминаешь первый день, когда ничего не понимал. Сколько уже прошло?", ex="Wie lange lernst du Deutsch? — Ein Jahr.", exru="Как долго ты учишь немецкий? — Год.")
w("verstehen", "Ich verstehe nicht.", "я не понимаю", 7, "confused", forms=["verstehen", "verstehe"],
  feel="Слова летят мимо. В голове туман, лоб морщится.", ex="Entschuldigung, ich verstehe nicht.", exru="Извините, я не понимаю.")
w("wiederholen", "Wiederholen Sie bitte!", "повторите, пожалуйста!", 7, "repeat",
  feel="Ты почти поймал смысл. Ещё разок, пожалуйста!", ex="Wiederholen Sie bitte!", exru="Повторите, пожалуйста!")
w("langsamer", "Sprechen Sie bitte langsamer!", "говорите, пожалуйста, медленнее!", 7, "slow",
  feel="Слова несутся, как поезд. Ты выставляешь ладонь: потише!", ex="Sprechen Sie bitte langsamer!", exru="Говорите, пожалуйста, медленнее!")
w("helfen", "Helfen Sie mir bitte!", "помогите мне, пожалуйста!", 7, "help",
  feel="Ты совсем запутался. Нужна чья-то рука.", ex="Entschuldigung, helfen Sie mir bitte!", exru="Извините, помогите мне, пожалуйста!")

# --- 8. Wie alt? Was von Beruf? - age, school, work ----------------------------------------
w("jahre_alt", "Ich bin … Jahre alt.", "мне … лет", 8, "cake",
  feel="Торт, свечки, и ты задуваешь их все разом.", ex="Ich bin 21 Jahre alt.", exru="Мне 21 год.")
w("q_alt", "Wie alt bist du?", "сколько тебе лет?", 8, "askage",
  feel="Мальчик тянется на цыпочках: он уже большой! А сколько ему?", ex="Wie alt bist du? — Ich bin zehn.", exru="Сколько тебе лет? — Десять.")
w("von_beruf", "von Beruf", "по профессии", 8, "briefcase",
  feel="Портфель в руке, утренняя спешка. Это твоё дело, твоя работа.", ex="Ich bin Manager von Beruf.", exru="Я менеджер по профессии.")
w("q_beruf", "Was bist du von Beruf?", "кто ты по профессии?", 8, "askjob", forms=["Was sind Sie von Beruf?"],
  feel="Ты смотришь на руки человека: в краске, в муке, в чернилах? Чем он занят?", ex="Was sind Sie von Beruf? — Ich bin Manager.", exru="Кто вы по профессии? — Я менеджер.")
w("arbeitslos", "arbeitslos", "безработный", 8, "nowork",
  feel="Утро, а спешить некуда. Портфель пылится в углу.", ex="Ich bin arbeitslos.", exru="Я безработный.")
w("schule", "in der Schule lernen", "учиться в школе", 8, "school", forms=["Schule"],
  feel="Звонок, рюкзак, мел на пальцах.", ex="Jonas lernt in der Schule.", exru="Йонас учится в школе.")
w("uni", "an der Universität studieren", "учиться в университете", 8, "uni", forms=["Universität", "studieren", "studiere", "studiert"],
  feel="Большие аудитории, толстые книги, кофе в бумажном стаканчике.", ex="Lena studiert an der Universität.", exru="Лена учится в университете.")
w("sein_poss", "sein, seine", "его", 8, "his",
  feel="Ты показываешь на соседа и его вещь: это его.", ex="Sein Name ist Pierre.", exru="Его зовут Пьер.")
w("ihr_poss", "ihr, ihre", "её", 8, "hers",
  feel="А теперь на соседку и её вещь: это её.", ex="Ihr Name ist Olga.", exru="Её зовут Ольга.")
w("Ihr_poss", "Ihr, Ihre", "Ваш, Ваша", 8, "yourpolite",
  feel="Вежливо, с большой буквы. Так говорят со взрослым на «Вы».", ex="Was ist Ihr Name?", exru="Как Ваше имя?")

# --- 9. Mein Hobby - free time -------------------------------------------------------------
w("hobby", "Hobby", "хобби", 9, "star", art="das", pl="Hobbys",
  feel="То, что делаешь не потому, что надо, а потому, что нравится.", ex="Mein Hobby ist Klavier spielen.", exru="Моё хобби — играть на пианино.")
w("freizeit", "Freizeit", "свободное время (in der Freizeit)", 9, "hammock", art="die",
  feel="Работа закончилась, вечер твой. Гамак качается.", ex="In der Freizeit lese ich Bücher.", exru="В свободное время я читаю книги.")
w("gern", "gern", "с удовольствием", 9, "smile",
  feel="Губы сами растягиваются в улыбку: да, это я люблю!", ex="Ich tanze gern.", exru="Я люблю танцевать.")
w("viele", "viele", "много", 9, "many",
  feel="Не одно, не два, а целая куча.", ex="Meine Hobbys sind viele!", exru="У меня много хобби!")
w("musik_hoeren", "Musik hören", "слушать музыку", 9, "headphones",
  feel="Наушники на ушах, глаза закрыты, голова кивает в такт.", ex="Jonas hört gern Musik.", exru="Йонас любит слушать музыку.")
w("buecher_lesen", "Bücher lesen", "читать книги", 9, "book",
  feel="Шелест страниц, запах бумаги, и ты уже в другом мире.", ex="Olga liest gern Bücher.", exru="Ольга любит читать книги.")
w("schwimmen", "schwimmen", "плавать", 9, "swim",
  feel="Вода держит тебя, руки гребут, ноги толкаются.", ex="Lena schwimmt gern.", exru="Лена любит плавать.")
w("sport_treiben", "Sport treiben", "заниматься спортом", 9, "ball",
  feel="Сердце стучит, щёки горят, кроссовки скрипят.", ex="Ich treibe gern Sport.", exru="Я люблю заниматься спортом.")
w("tanzen", "tanzen", "танцевать", 9, "dance",
  feel="Музыка, и ноги сами пускаются в пляс.", ex="Wir tanzen!", exru="Мы танцуем!")
w("singen", "singen", "петь", 9, "note",
  feel="Мелодия поднимается из груди и вылетает наружу.", ex="Frau Post singt gern.", exru="Фрау Пост любит петь.")
w("kochen", "kochen", "готовить", 9, "pot",
  feel="Шкворчит сковородка, пахнет луком и травами.", ex="Pierre kocht gern.", exru="Пьер любит готовить.")
w("klavier", "Klavier spielen", "играть на пианино", 9, "piano",
  feel="Чёрно-белые клавиши, пальцы бегут сами.", ex="Mein Hobby ist Klavier spielen.", exru="Моё хобби — играть на пианино.")
w("reisen", "reisen", "путешествовать", 9, "suitcase",
  feel="Чемодан, вокзал, новый город за окном поезда.", ex="Herr Wolf reist gern.", exru="Господин Вольф любит путешествовать.")
w("q_hobby", "Was ist dein Hobby?", "какое у тебя хобби?", 9, "askhobby",
  feel="Ты хочешь узнать человека получше: а что он любит?", ex="Was ist dein Hobby? — Kochen!", exru="Какое у тебя хобби? — Готовить!")

# --- 10. Wie geht's? - feelings --------------------------------------------------------------
w("q_geht_dir", "Wie geht es dir?", "как у тебя дела?", 10, "askmood", forms=["Und dir?"],
  feel="Ты заглядываешь другу в глаза: как ты там?", ex="Wie geht es dir? — Gut, und dir?", exru="Как у тебя дела? — Хорошо, а у тебя?")
w("q_geht_ihnen", "Wie geht es Ihnen?", "как у Вас дела?", 10, "askmood2", forms=["Und Ihnen?"],
  feel="То же самое, но вежливо, на «Вы». Со взрослыми соседями.", ex="Wie geht es Ihnen? — Sehr gut, danke!", exru="Как у Вас дела? — Очень хорошо, спасибо!")
w("sehr_gut", "Es geht mir sehr gut.", "у меня всё очень хорошо", 10, "mood5",
  feel="Хочется прыгать и обнимать всех подряд.", ex="Es geht mir sehr gut!", exru="У меня всё очень хорошо!")
w("gut", "Es geht mir gut.", "у меня всё хорошо", 10, "mood4",
  feel="Спокойная улыбка. Всё в порядке.", ex="Danke, es geht mir gut.", exru="Спасибо, у меня всё хорошо.")
w("es_geht", "Es geht.", "нормально", 10, "mood3",
  feel="Ни туда ни сюда. Ладонь качается: так себе.", ex="Wie geht's? — Es geht.", exru="Как дела? — Нормально.")
w("nicht_so_gut", "Es geht mir nicht so gut.", "у меня не очень", 10, "mood2",
  feel="Плечи опущены, вздох. Бывало и лучше.", ex="Es geht mir nicht so gut.", exru="У меня не очень.")
w("schlecht", "Es geht mir schlecht.", "мне плохо", 10, "mood1",
  feel="Голова тяжёлая, хочется под одеяло.", ex="Es geht mir schlecht.", exru="Мне плохо.")

# --- rules -------------------------------------------------------------------------------------
RULES = {}


def rule(key, title, rows, note, ch):
    RULES[key] = dict(key=key, title=title, rows=rows, note=note, ch=ch)


rule("tageszeit", "Приветствие по часам", [["Guten Morgen!", "утром"], ["Guten Tag!", "днём"], ["Guten Abend!", "вечером"], ["Gute Nacht!", "перед сном"], ["Hallo! Hi!", "всегда, по-дружески"]],
     "Смотри на небо: какое время, такое и приветствие. «Gute Nacht» — это не «здравствуй», а «я иду спать».", 1)
rule("abschied", "Как попрощаться", [["Tschüss!", "другу, ребёнку"], ["Auf Wiedersehen!", "взрослому, вежливо"], ["Bis bald!", "до скорого, всем"], ["Gute Nacht!", "на ночь"]],
     "Tschüss — для тех, с кем на «ты». Auf Wiedersehen — для тех, с кем на «Вы».", 1)
rule("hoeflich", "Вежливые слова", [["Entschuldigung!", "извините"], ["Danke! Danke schön!", "спасибо"], ["Vielen Dank!", "большое спасибо"], ["Tut mir leid.", "мне жаль"], ["Keine Ahnung!", "без понятия!"]],
     "Entschuldigung — до (чтобы обратиться или извиниться), Danke — после.", 2)
rule("fragewort", "Слова-вопросы", [["Wer?", "кто?"], ["Wie?", "как?"], ["Wo?", "где?"], ["Wann?", "когда?"], ["Woher?", "откуда?"], ["Was?", "что?"]],
     "Почти все вопросы начинаются на W. Сразу за ним идёт глагол: Wo wohnst du?", 3)
rule("du_sie", "du или Sie", [["Wie heißt du?", "другу, ребёнку"], ["Wie heißen Sie?", "взрослому, вежливо"], ["Wie geht es dir?", "на «ты»"], ["Wie geht es Ihnen?", "на «Вы»"]],
     "Sie всегда с большой буквы. С незнакомыми взрослыми начинай с Sie.", 4)
rule("mein", "mein или meine", [["der Name", "mein Name"], ["das Hobby", "mein Hobby"], ["die Adresse", "meine Adresse"], ["die Hobbys", "meine Hobbys"]],
     "mein, dein, sein, ihr, Ihr — для der и das. С die и для «много» добавляется -e: meine, deine, seine, ihre, Ihre.", 6)
rule("hilfe", "Если не понимаешь", [["Ich verstehe nicht.", "я не понимаю"], ["Wiederholen Sie bitte!", "повторите!"], ["Sprechen Sie bitte langsamer!", "медленнее!"], ["Helfen Sie mir bitte!", "помогите!"]],
     "Не понимать — нормально. Главное — сказать об этом.", 7)
rule("sein_ihr", "его, её, Ваш", [["Pierre", "sein Name, seine Adresse"], ["Olga", "ihr Name, ihre Adresse"], ["Sie", "Ihr Name, Ihre Adresse"]],
     "sein — его, ihr — её, Ihr с большой буквы — Ваш. С die — тоже -e.", 8)
rule("wiegehts", "Wie geht's?", [["Es geht mir sehr gut.", "очень хорошо"], ["Es geht mir gut.", "хорошо"], ["Es geht.", "нормально"], ["Es geht mir nicht so gut.", "не очень"], ["Es geht mir schlecht.", "плохо"]],
     "Ответил — спроси в ответ: Und dir? Und Ihnen?", 10)

CH_TITLES = {1: "Guten Morgen!", 2: "Entschuldigung!", 3: "Wer ist das?", 4: "Mein Name ist …", 5: "Woher kommst du?",
             6: "Wo wohnst du?", 7: "Welche Sprachen?", 8: "Wie alt? Welcher Beruf?", 9: "Mein Hobby", 10: "Wie geht's?"}
ORDER = sorted(W, key=lambda k: W[k]["ch"])  # stable: keeps the order inside a chapter
RULE_ORDER = list(RULES)
