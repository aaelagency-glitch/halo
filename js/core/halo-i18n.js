(function initHaloEnglishUI() {
  const pairs = [
    ['Пароль','Password'],['Войти','Sign in'],['Создать аккаунт','Create account'],['Выйти','Sign out'],
    ['Открыть уровни и достижения','Open levels and achievements'],['Уровень 1 · Начало','Level 1 · Beginning'],
    ['Вечерний чек-ин','Evening check-in'],['Привычки','Habits'],['Идеи и желания','Ideas and wishes'],['Идеи','Ideas'],
    ['Задачи Inbox','Inbox tasks'],['Высокий приоритет','High priority'],['Средний приоритет','Medium priority'],['Низкий приоритет','Low priority'],
    ['Высокий','High'],['Средний','Medium'],['Низкий','Low'],['Отмена','Cancel'],['Добавить','Add'],
    ['Календарь','Calendar'],['Обновить','Refresh'],['Отключить','Disconnect'],['Открыть Google Calendar','Open Google Calendar'],
    ['Нет событий','No events'],['Доска','Board'],['Скрыть календарь','Hide calendar'],['Показать календарь','Show calendar'],
    ['Помидоры','Pomodoros'],['Сегодня','Today'],['Пауза','Pause'],['Продолжить','Continue'],
    ['Перетащи сюда помидор или задачу','Drag a tomato or task here'],['Корзина','Basket'],['Дашборд задач','Task dashboard'],
    ['выполнено','completed'],['за 7 дней','in 7 days'],['помидоров','pomodoros'],['просрочено','overdue'],
    ['Прогресс по дням','Daily progress'],['За последние 7 дней','Last 7 days'],
    ['Желания','Wishes'],['Цели','Goals'],['Желания на','Wishes for'],['Год списка желаний','Wishlist year'],
    ['Добавить желание','Add wish'],['Мой прогресс','My progress'],['Добавь первое желание на этот год','Add your first wish for this year'],
    ['Мои цели','My goals'],['Добавить цель','Add goal'],['Небольшие действия и устойчивый недельный ритм','Small actions and a steady weekly rhythm'],
    ['Привычка','Habit'],['Эта неделя','This week'],['Отметь первое небольшое действие','Mark your first small action'],
    ['Один пропуск не отменяет прогресс','One missed day does not erase your progress'],
    ['Опросник','Check-in'],['Аналитика','Insights'],['Начать опросник','Start check-in'],['Календарь цикла','Cycle calendar'],
    ['Добавить менструацию','Add period'],['Первый день','First day'],['Последний день','Last day'],['Сохранить период','Save period'],
    ['Нет данных','No data'],['Отметь начало периода','Mark the beginning of your period'],
    ['После этого здесь появится текущий день цикла и осторожная подсказка о возможных ощущениях.','Your current cycle day and a gentle note about possible feelings will appear here.'],
    ['История циклов','Cycle history'],['периодов записано','periods recorded'],['средняя длина цикла','average cycle length'],
    ['средняя длительность менструации','average period length'],['Менструация','Period'],['Длительность','Duration'],['Цикл','Cycle'],
    ['Как ты себя чувствуешь?','How do you feel?'],['Нейтрально / нестабильно','Neutral / unsettled'],['Эмоции','Emotions'],
    ['Можно выбрать несколько — без ограничения по количеству.','Choose as many as you need.'],['Что повлияло?','What influenced you?'],
    ['Выбери все факторы, которые были важны сегодня.','Choose all factors that mattered today.'],['Быстрые метрики','Quick metrics'],
    ['Сон','Sleep'],['плохо','poor'],['нормально','okay'],['хорошо','good'],['Энергия','Energy'],['Стресс','Stress'],['Фокус','Focus'],
    ['низкая','low'],['высокая','high'],['низкий','low'],['высокий','high'],['Укажи дату','Choose a date'],['Длина цикла (дней)','Cycle length (days)'],
    ['Кофе','Coffee'],['чашек сегодня','cups today'],['симптомы','symptoms'],['Боль','Pain'],['Усталость','Fatigue'],
    ['Раздражительность','Irritability'],['Тяга к сладкому','Sugar cravings'],['Тревожность','Anxiety'],['Вздутие','Bloating'],
    ['Короткая заметка','Short note'],['Что важно запомнить про день?','What is worth remembering about today?'],
    ['Например: плохо спала, было собеседование, вечером стало спокойнее после прогулки','For example: slept poorly, had an interview, felt calmer after an evening walk'],
    ['Рефлексия дня','Daily reflection'],['Необязательно — заполни то, что откликается.','Optional — fill in what feels useful.'],
    ['Главная победа дня','Biggest win today'],['Что получилось сегодня?','What went well today?'],['Один шаг на завтра','One step for tomorrow'],
    ['Что самое важное завтра?','What matters most tomorrow?'],['Главный вывод дня','Main takeaway'],['Ключевое ощущение или инсайт...','Key feeling or insight...'],
    ['Что прошло хорошо?','What went well?'],['Даже мелочи считаются...','Small things count too...'],['Что не сработало?','What did not work?'],
    ['Что отвлекало?','What distracted you?'],['Сохранить чек-ин','Save check-in'],['Чек-ин сохранён · Мягкий инсайт','Check-in saved · Gentle insight'],
    ['Записи и графики','Entries and charts'],['Неделя','Week'],['Месяц','Month'],['Настроение','Mood'],['Записей','Entries'],
    ['Что влияло','What influenced you'],['Записи','Entries'],['Нет записей за этот период','No entries for this period'],
    ['Что чувствовала?','What did you feel?'],['Что происходило? Как это проявлялось?','What happened? How did it show up?'],
    ['Подросток','Teenager'],['Критик','Critic'],['нет','no'],['да','yes'],
    ['Спокойно','Calm'],['Радостно','Joyful'],['Интерес','Interested'],['Вдохновение','Inspired'],['Уверенность','Confident'],
    ['Надежда','Hopeful'],['Благодарность','Grateful'],['Любовь / тепло','Love / warmth'],['Гордость','Proud'],['Облегчение','Relieved'],
    ['Удовольствие','Pleasure'],['Тревожно','Anxious'],['Грусть','Sadness'],['Апатия','Apathy'],['Раздражение','Irritation'],
    ['Злость','Anger'],['Обида','Hurt'],['Страх','Fear'],['Стыд','Shame'],['Вина','Guilt'],['Одиночество','Loneliness'],
    ['Разочарование','Disappointment'],['Растерянность','Confusion'],['Напряжение','Tension'],['Перегруз','Overload'],['Скука','Boredom'],['Нейтрально','Neutral'],
    ['Плохой сон','Poor sleep'],['Прогулка','Walk'],['Спорт','Exercise'],['Дедлайны','Deadlines'],['Поиск работы','Job search'],
    ['Прогресс в работе','Work progress'],['Прокрастинация','Procrastination'],['Поддержка','Support'],['Конфликт','Conflict'],['Общение','Socializing'],
    ['Здоровье','Health'],['Деньги','Money'],['Еда / кофе','Food / coffee'],['Спокойствие','Calm'],['Ясность','Clarity'],
    ['Забота о себе','Self-care'],['Решительность','Determination'],['Поддержка себя','Self-support'],['Желание поддержки','Need for support'],
    ['Беспомощность','Helplessness'],['Протест','Defiance'],['Бунт','Rebellion'],['Обида на мир','Resentment'],['Агрессия','Aggression'],
    ['Несправедливость','Unfairness'],['Самокритика','Self-criticism'],['Тревожные мысли','Anxious thoughts'],['Перегруз информацией','Information overload'],
    ['Чувство смысла','Sense of meaning'],['Достижение','Achievement'],['Не понимаю причину','I do not know why'],
    ['Люди и отношения','People and relationships'],['Внутреннее состояние','Inner state'],['Семья','Family'],['Отношения','Relationships'],['Друзья','Friends'],
    ['Приятное общение','Pleasant conversation'],['Количество сна','Sleep duration'],['Почему сон был коротким?','Why was your sleep short?'],
    ['Добавить заметку…','Add a note…'],['Новая идея…','New idea…'],['Удалить','Delete'],['Редактировать','Edit'],['Сохранить','Save'],['Закрыть','Close'],
    ['Название','Title'],['Голосовой ввод','Voice input'],['Детали, ссылки, заметки…','Details, links, notes…'],['Выполнить до','Due date'],
    ['Выбрать дату','Choose a date'],['Сколько времени запланировать','Planned duration'],['Во сколько','Start time'],['Время начала задачи','Task start time'],
    ['тег','tag'],['приоритет','priority'],['подзадачи','subtasks'],['повтор','repeat'],['Каждый день','Every day'],['Каждую неделю','Every week'],
    ['Каждый месяц','Every month'],['Повторять до','Repeat until'],['Завершить задачу','Complete task'],['Запустить Pomodoro для этой задачи','Start Pomodoro for this task'],
    ['Сколько времени ушло?','How long did it take?'],['Готово','Done'],['мин','min'],['час','hour'],['часа','hours'],
    ['Помощник','Assistant'],['Создаёт задачи в твоём календаре','Creates tasks in your calendar'],['Открыть помощника','Open assistant'],
    ['Закрыть помощника','Close assistant'],['Сообщение помощнику','Message to assistant'],['Создай задачу на воскресенье…','Create a task for Sunday…'],
    ['Отправить','Send'],['Синхронизация с твоей базой включена','Sync with your database is on'],['Сохраняет локально на этом устройстве','Saved locally on this device'],
    ['Как создать задачу:','How to create a task:'],['Напиши, что нужно сделать.','Write what you need to do.'],
    ['Укажи день или дату. Если даты нет, задача будет создана на сегодня.','Add a day or date. If no date is provided, the task will be created for today.'],
    ['При желании добавь время и место.','Optionally add a time and place.'],['Примеры:','Examples:'],
    ['Помощник добавил задачу','Assistant added the task'],['Задача добавлена','Task added'],['Задача завершена','Task completed'],['Задача удалена','Task deleted'],
    ['Нет просроченных задач.','No overdue tasks.'],['Пока нет завершённых задач за неделю','No completed tasks this week yet'],
    ['Время задачи изменено','Task time updated'],['Длительность задачи изменена','Task duration updated'],
    ['Свернуть','Minimize'],['Развернуть','Expand'],['Скрыть','Hide'],['Остановить','Stop'],['Остановить Pomodoro','Stop Pomodoro'],
    ['Сделано','Done'],['Частично','Partial'],['Пропуск','Skip'],['Прогресс недели','Weekly progress'],
    ['Доход','Income'],['Расходы','Expenses'],['Остаток до цели','Remaining to goal'],['Всего накоплений','Total savings'],['Накопления скрыты','Savings hidden'],
    ['Могу ли я это купить?','Can I afford this?'],['Проверить','Check'],['Все категории','All categories'],['Найти транзакцию','Find a transaction'],
    ['Операции месяца','Monthly transactions'],['Добавить операцию','Add transaction'],['Дата','Date'],['Тип','Type'],['Категория','Category'],
    ['Сумма','Amount'],['Комментарий','Note'],['необязательно','optional'],['Сохранить операцию','Save transaction'],['Все месяцы','All months'],
    ['Работа','Work'],['Транспорт','Transport'],['Продукты','Groceries'],['Подписки','Subscriptions'],['Другое','Other'],['Кафе','Cafe'],
    ['Хобби/спорт','Hobbies / sports'],['Переводы','Transfers'],['Жильё','Housing'],['Одежда','Clothing'],
    ['Отметить исполненным','Mark as fulfilled'],['Убрать отметку','Remove mark'],['Исполнено','Fulfilled'],['Ура! Исполнено!','Hooray! Fulfilled!'],
    ['Добавить идею','Add idea'],['Цвет стикера','Sticker color'],['Жёлтый','Yellow'],['Зелёный','Green'],['Голубой','Blue'],['Розовый','Pink'],['Фиолетовый','Purple'],
    ['Дневник','Journal'],['Настроение сегодня','Mood today'],['Недостаточно данных','Not enough data yet'],
    ['моя запись','manual entry'],['Ничего не найдено','Nothing found'],['Нет операций','No transactions'],['вручную','manual'],['Удалить операцию','Delete transaction'],
    ['Введи сумму покупки','Enter a purchase amount'],['ДА','YES'],['Можно. После покупки до цели останется','You can afford it. Remaining to goal after purchase:'],
    ['ВПРИТЫК','TIGHT'],['Выйдешь за цель','This exceeds the goal'],['но уложишься в максимум','but stays within the maximum'],['останется','remaining'],
    ['НЕТ','NO'],['Превысишь максимум на','You will exceed the maximum by'],['Лучше отложить','Better to wait'],['Заполни дату и сумму','Enter a date and amount'],
    ['Добавить карточку','Add card'],['Предыдущий день','Previous day'],['Следующий день','Next day'],['Меню календаря','Calendar menu'],
    ['Календарь недоступен','Calendar unavailable'],['Синхронизация Google Calendar сейчас отключена.','Google Calendar sync is currently off.'],
    ['Введи токен и Chat ID','Enter a token and Chat ID'],['Уведомления активны.','Notifications are active.'],['Сначала введи токен','Enter the token first'],
    ['Ищу...','Searching...'],['Chat ID найден','Chat ID found'],['Не нашёл. Напиши боту любое сообщение и повтори.','Not found. Send the bot a message and try again.'],
    ['Нет сообщений. Напиши своему боту и нажми снова.','No messages. Send your bot a message and try again.'],['Отправляю...','Sending...'],
    ['Тест успешен!','Test successful!'],['Бот подключён и готов присылать уведомления.','The bot is connected and ready to send notifications.'],
    ['Сообщение отправлено в Telegram!','Message sent to Telegram!'],['Проверь токен и Chat ID.','Check the token and Chat ID.'],
    ['Бот не настроен. Введи токен и Chat ID выше.','The bot is not configured. Enter the token and Chat ID above.'],['отправлено','sent'],['ожидает','pending'],
    ['Бот активен','Bot active'],['Утреннее','Morning'],['Вечернее','Evening'],
    ['Чтобы создать задачу, напиши название, день или дату. Время и место можно добавить по желанию. Если дата не указана, я поставлю задачу на сегодня.','To create a task, write its title and a day or date. Time and place are optional. If there is no date, I will add it for today.'],
    ['Завтра тренировка в 10:00','Workout tomorrow at 10:00'],['21 июля позвонить врачу','Call the doctor on July 21'],
    ['Я не нашла название задачи. Попробуй, например:','I could not find a task title. Try, for example:'],['Готово','Done'],
    ['Фильтр по категории','Category filter'],['Поиск по операциям','Search transactions'],['Помощник по задачам','Task assistant'],
    ['Запустить Pomodoro','Start Pomodoro'],['Удалить задачу','Delete task'],['Выбрать дату выполнения','Choose a due date'],
    ['Например, съездить к морю','For example, take a trip to the sea'],['Почему хочется, детали, адрес...','Why you want it, details, address...'],
    ['Например, 50 €','For example, €50'],['Например, найти новую работу','For example, find a new job'],
    ['Что изменится, когда цель будет достигнута?','What will change when this goal is achieved?'],['Прогресс по шагам','Step progress'],
    ['Например: накопить 50 000 $','For example: save $50,000'],['Например: прогулка','For example: walk'],
    ['Акне','Acne'],['Валерия','Valeria'],['Лера','Lera'],['Злость на себя','Anger at myself'],['Разочарование в себе','Disappointment in myself'],
    ['Тревога','Anxiety'],['Осуждение','Judgment'],['Сохранено','Saved'],['История','History'],['Пока нет записей','No entries yet'],
    ['Продуктивность','Productivity'],['История ответов','Answer history'],['учитывать переводы','include transfers'],
    ['Цель €','Goal €'],['Макс €','Maximum €'],['Сейчас, €','Current, €'],['Цель, €','Goal, €'],['Расходы по категориям','Expenses by category'],
    ['цель','goal'],['максимум','maximum'],['Нажми на столбик, чтобы открыть месяц. Данные из банковских выписок + мои записи.','Click a bar to open the month. Data comes from bank statements and manual entries.'],
    ['Расход','Expense'],['минут','minutes'],['На этой неделе','This week'],['Позже','Later'],
    ['Новое желание','New wish'],['Что ты хочешь?','What do you want?'],['Купить','Buy'],['Сделать','Do'],['Сходить','Go out'],['Поехать','Travel'],
    ['Заметка (необязательно)','Note (optional)'],['Примерная стоимость','Estimated cost'],['Ссылка','Link'],['Год','Year'],
    ['Новая цель','New goal'],['Зачем мне это?','Why do I want this?'],['Период','Period'],['3 месяца','3 months'],['6 месяцев','6 months'],['1 год','1 year'],
    ['Без периода','No period'],['Дедлайн','Deadline'],['Шаги','Steps'],['Отмечай выполненные шаги — прогресс посчитается автоматически.','Mark completed steps and progress will update automatically.'],
    ['Статус','Status'],['В работе','In progress'],['На паузе','Paused'],['Завершена','Completed'],['Начало','Beginning'],
    ['До следующего уровня: 100 XP','100 XP to the next level'],['Достижения','Achievements'],['Последние награды','Recent rewards'],
    ['Новая привычка','New habit'],['Иконка','Icon'],['Как отмечать','How to track'],['Сделано / частично / пропущено','Done / partial / skipped'],
    ['Продолжительность','Duration'],['Количество','Count'],['Цель в неделю','Weekly goal'],['Цвет','Color'],['Синий','Blue'],['Оранжевый','Orange'],
    ['Цель за день','Daily goal'],['Единица','Unit'],['Удалить повторяющуюся задачу?','Delete recurring task?'],
    ['Выбери, удалить задачу только в этот день или во все дни серии.','Choose whether to delete this occurrence or the entire series.'],
    ['Только этот день','Only this day'],['Все дни','All days'],['Записала!','Saved!'],['Назад','Back'],['Далее','Next'],['Запись за день','Daily entry'],
    ['Сегодня английский в 18:00','English today at 18:00'],['В воскресенье концерт в Лимасоле в 19:00','Concert in Limassol on Sunday at 19:00'],
    ['21 июля записаться к врачу','Book a doctor appointment on July 21'],
    ['Первый шаг','First step'],['Завершить первую задачу','Complete your first task'],['Неделя движения','A week in motion'],
    ['Выполнить недельную цель привычки','Complete a habit weekly goal'],['Глубокий фокус','Deep focus'],['Набрать суммарно 60 минут фокуса','Reach 60 total focus minutes'],
    ['Возвращение','Comeback'],['Продолжить привычку после перерыва','Resume a habit after a break'],['Устойчивый ритм','Steady rhythm'],
    ['Четыре успешные недели привычки','Four successful habit weeks'],['Мастер ритма','Rhythm master'],['Достижение','Achievement'],['Новый уровень','New level'],
    ['Первая награда появится после выполненного действия','Your first reward will appear after a completed action'],['Задача','Task'],
    ['Все подзадачи выполнены','All subtasks completed'],['цель дня','daily goal'],['учтено в дневной цели','included in the daily goal'],
    ['частично','partial'],['цель недели','weekly goal'],['Завершённых задач пока нет','No completed tasks yet'],['Inbox пуст — добавь новую задачу','Inbox is empty — add a task'],
    ['Задача перенесена в календарь на сегодня','Task moved to today’s calendar'],['Проверь почту и подтверди адрес, потом войди.','Check your email, confirm your address, then sign in.'],
    ['Поле идей','Idea board'],['стикер','sticker'],['стикеров','stickers'],['Добавить стикер','Add sticker'],
    ['Добавь первый стикер и перетащи его в любое место','Add your first sticker and drag it anywhere'],['Меню','Menu'],['Добавить задачу','Add task'],
    ['Выбери дату «Повторять до»','Choose a repeat-until date'],['Дата окончания должна быть не раньше первого дня','The end date cannot be before the first day'],
    ['Все повторения удалены','All occurrences deleted'],['Удалить задачу?','Delete task?'],['Это действие нельзя отменить.','This action cannot be undone.'],
    ['Идея сохранена','Idea saved'],['Здесь будет собираться история того, что сбылось','Your fulfilled wishes will appear here'],
    ['есть чем гордиться!','there is a lot to be proud of!'],['продолжай в своём темпе','keep going at your own pace'],
    ['Добавь желания на','Add wishes for'],['что купить, сделать, куда сходить или поехать','things to buy, do, visit, or travel to'],
    ['Открыть ссылку','Open link'],['Желание возвращено в список','Wish returned to the list'],['Редактировать желание','Edit wish'],
    ['Желание удалено','Wish deleted'],['Напиши, чего ты хочешь','Write what you want'],['Желание обновлено','Wish updated'],['Желание добавлено','Wish added'],
    ['Отметить шаг выполненным','Mark step as completed'],['Удалить шаг','Delete step'],['Добавь первый небольшой и конкретный шаг','Add a small, specific first step'],
    ['Такой шаг уже добавлен','This step has already been added'],['завершено','completed'],['Добавь цель, объясни себе «зачем»','Add a goal, explain why it matters'],
    ['и разбей её на небольшие шаги','and break it into small steps'],['Зачем:','Why:'],['Добавь шаги','Add steps'],['Вернуть в работу','Return to active'],
    ['Завершить цель','Complete goal'],['Удалить цель?','Delete goal?'],['Цель и её шаги будут удалены.','The goal and its steps will be deleted.'],
    ['Все шаги выполнены — цель завершена','All steps are done — goal completed'],['Цель возвращена в работу','Goal returned to active'],['Редактировать цель','Edit goal'],
    ['Цель удалена','Goal deleted'],['Напиши название цели','Enter a goal name'],['Цель обновлена','Goal updated'],['Цель добавлена','Goal added'],
    ['Зал','Gym'],['Море','Sea'],['Ходьба','Walking'],['Чтение','Reading'],['раз','times'],['день','day'],['дня','days'],['дней','days'],['в неделю','per week'],
    ['Добавь первую привычку','Add your first habit'],['Всё запланированное на сегодня выполнено','Everything planned for today is complete'],
    ['Хороший темп — можно продолжить с одного небольшого шага','Good pace — continue with one small step'],['Начни с самой лёгкой привычки','Start with the easiest habit'],
    ['Недельные цели выполнены — отличный устойчивый ритм','Weekly goals completed — a great steady rhythm'],['Ты уже заметно продвинулась на этой неделе','You have made clear progress this week'],
    ['Эту задачу нельзя запустить в Pomodoro','This task cannot be started in Pomodoro'],['Сделай короткий перерыв и возвращайся, когда будешь готова','Take a short break and return when you are ready'],
    ['Вчера','Yesterday'],['Пока нет завершённых задач за последние 7 дней','No completed tasks in the last 7 days'],['Открыть задачу','Open task'],
    ['Очень тяжело','Very difficult'],['Плохое состояние','Feeling low'],['Хорошее состояние','Feeling good'],['Очень хорошо','Very good'],
    ['Менструальная','Menstrual'],['Фолликулярная','Follicular'],['Овуляция','Ovulation'],['Лютеиновая','Luteal'],
    ['Укажи данные цикла, чтобы увидеть фазу.','Add cycle data to see the phase.'],['Укажи дату ниже','Choose a date below'],['День','Day'],
    ['Укажи дату начала последней менструации','Enter the first day of your last period'],['Заполняй чек-ин несколько дней подряд, чтобы увидеть первые закономерности.','Complete check-ins for several days to see the first patterns.'],
    ['Ошибка загрузки','Loading error'],['Сохраняю...','Saving...'],['Ошибка','Error'],['Запись сохранена','Entry saved'],['Ошибка удаления','Deletion error'],['Запись удалена','Entry deleted'],
    ['Ребёнок','Child'],['Взрослый','Adult'],['Тренер','Coach'],['Бунтарь','Rebel'],['Мои части','My parts'],['Локация','Location'],['Возможные факторы','Possible factors'],
    ['Физические ощущения','Physical sensations'],['Что важно запомнить','What to remember'],['Что поддержит завтра','What may help tomorrow'],['Удалить запись','Delete entry'],
    ['Недостаточно повторяющихся данных','Not enough repeated data'],['Факторы','Factors'],['Симптомы','Symptoms'],['Части','Parts'],['Победа','Win'],
    ['Прошло хорошо','Went well'],['Не сработало','Did not work'],['Отвлекало','Distractions'],['Завтра','Tomorrow'],['Вывод','Takeaway'],
    ['скрыть симптомы','hide symptoms'],['Сегодня ни одна часть не была активна — это тоже важное наблюдение.','No part was active today — that is useful information too.'],
    ['Сегодня была активна:','Active today:'],['Ни одна часть не была активна','No part was active'],['Данные стоит обновить','Data needs updating'],
    ['Последняя отметка была давно. Добавь дату начала нового периода, чтобы расчёт снова был точнее.','The last entry was a while ago. Add the start of a new period to improve the estimate.'],
    ['Лютеиновая · возможный ПМС','Luteal · possible PMS'],['конец не указан','end not specified'],['текущий','current'],['Изменить','Edit'],
    ['Сохранить изменения','Save changes'],['Удалить запись цикла?','Delete cycle entry?'],['Даты начала и окончания будут удалены из истории.','The start and end dates will be removed from history.'],
    ['Запись цикла удалена','Cycle entry deleted'],['Выбери первый день менструации','Choose the first day of your period'],['Последний день не может быть раньше первого','The last day cannot be before the first'],
    ['Запись с таким первым днём уже существует','An entry with this first day already exists'],['Период сохранён','Period saved'],['Начало сохранено — конец можно добавить позже','Start saved — you can add the end later'],
    ['Как ты себя чувствовала сегодня в целом?','How did you feel overall today?'],['Оцени от 1 до 10','Rate from 1 to 10'],['очень тяжело','very difficult'],['очень хорошо','very good'],
    ['Хочешь немного разобраться и поддержать себя сейчас?','Would you like to understand what is happening and support yourself right now?'],
    ['Какие эмоции были заметнее всего?','Which emotions stood out most?'],['Можно выбрать несколько','Choose several'],['Позитивные','Positive'],['Негативные','Negative'],['Нейтральные','Neutral'],
    ['Усталость или мало сна','Fatigue or too little sleep'],['Работа или учёба','Work or study'],['Конфликт или напряжение','Conflict or tension'],
    ['Физический дискомфорт','Physical discomfort'],['Соцсети или новости','Social media or news'],['Не понимаю почему','I do not know why'],
    ['Написать близкому','Message someone close'],['Выпить воды или поесть','Drink water or eat'],['Выйти на воздух','Step outside'],
    ['Сделать короткую паузу','Take a short break'],['Подышать спокойно','Breathe slowly'],['Убрать телефон на 10 минут','Put the phone away for 10 minutes'],
    ['Выписать мысли','Write down your thoughts'],['Просто побыть без требований','Rest without expectations'],['Радость','Joy'],['Любовь и тепло','Love and warmth'],
    ['Нейтральность','Neutrality'],['Удивление','Surprise'],['Неопределённость','Uncertainty'],['Задумчивость','Thoughtfulness'],['Чувствительность','Sensitivity'],
    ['Сколько энергии у тебя было сегодня?','How much energy did you have today?'],['почти не было','almost none'],['очень много','a lot'],
    ['Насколько напряжённым был день?','How stressful was your day?'],['спокойный','calm'],['очень напряжённый','very stressful'],
    ['Как ты спала прошлой ночью?','How did you sleep last night?'],['Укажи длительность и качество сна','Add sleep duration and quality'],
    ['Ритм','Rhythm'],['Движение','Momentum'],['Устойчивость','Consistency'],['Опора','Support'],
    ['Уровень','Level'],['До следующего уровня:','To the next level:'],['Время начала','Start time'],
    ['Описание идеи','Idea description'],['Выбрать оттенок','Choose a shade'],['Не сегодня','Not today'],
    ['Уменьшить','Decrease'],['Увеличить','Increase'],['Все желания','All wishes'],['Уже исполнилось','Already fulfilled'],
    ['года исполнены','are fulfilled for the year'],['Один Pomodoro завершён.','One Pomodoro completed.'],
    ['Pomodoro завершён.','Pomodoro completed.'],['Pomodoro завершён','Pomodoro completed'],
    ['Задача:','Task:'],['может быть связано с:','may be connected with:'],
    ['Проверь это ещё несколько дней, чтобы увидеть закономерность.','Observe this for a few more days to see whether a pattern repeats.'],
    ['С этим могли быть связаны:','This may have been connected with:'],
    ['Это только возможная связь — стоит понаблюдать, повторяется ли она.','This is only a possible connection — it is worth observing whether it repeats.'],
    ['Ты выбрала:','You chose:'],['Попробуй сделать только этот один маленький шаг — большего прямо сейчас не требуется.','Try only this one small step — nothing more is required right now.'],
    ['В дне были заметны:','Notable moments today:'],['На сегодня:','For today:'],['Активные задачи:','Active tasks:'],
    ['Задач пока нет. Добавь что-нибудь в планнер!','No tasks yet. Add something to your planner!'],
    ['Доброе утро!','Good morning!'],['Ты справишься — удачного дня!','You can do this — have a good day!'],
    ['Что ты сделала сегодня:','What you completed today:'],['Итоги дня','Day summary'],
    ['Долго была в телефоне','Spent too long on the phone'],['Поздно легла','Went to bed late'],['Было трудно уснуть','Had trouble falling asleep'],
    ['Часто просыпалась','Woke up often'],['Проснулась слишком рано','Woke up too early'],['Боль или дискомфорт','Pain or discomfort'],
    ['Было жарко или холодно','It was too hot or cold'],['Шум','Noise'],['Кофе поздно вечером','Coffee late in the evening'],['Разбудили люди или питомцы','People or pets woke me'],
    ['Что могло повлиять на твоё состояние?','What may have influenced how you felt?'],['Можно выбрать несколько — это возможные связи, а не причины','Choose several — these are possible connections, not causes'],
    ['Сон и тело','Sleep and body'],['Хороший сон','Good sleep'],['Плохое самочувствие','Feeling unwell'],['Мало отдыха','Not enough rest'],
    ['Работа и дела','Work and tasks'],['Много работы','Heavy workload'],['Учёба или поиск работы','Study or job search'],['Много встреч','Many meetings'],
    ['Заметный прогресс','Noticeable progress'],['Завершённая задача','Completed task'],['Были ли заметные физические ощущения?','Did you notice any physical sensations?'],
    ['Можно пропустить или выбрать несколько','Skip or choose several'],['Жар или озноб','Feeling hot or chilled'],['Какие части тебя проявлялись сегодня?','Which parts of you showed up today?'],
    ['Заполни только те поля, которые откликаются — можно пропустить весь шаг','Fill only what feels relevant — you can skip this step'],
    ['В какой стране ты находилась сегодня?','Which country were you in today?'],['Что сегодня особенно важно запомнить?','What is especially worth remembering today?'],
    ['Событие, мысль или возможная причина твоего состояния…','An event, thought, or possible influence on how you felt…'],
    ['Мне жаль, что сегодня тяжело. Необязательно сразу всё объяснять — можно просто отметить то, что откликается.','I am sorry today feels hard. You do not need to explain everything — just mark what feels relevant.'],
    ['Что могло повлиять?','What may have influenced this?'],['Или напиши своими словами','Or write it in your own words'],['Что сейчас кажется посильным?','What feels manageable right now?'],
    ['Количество часов сна','Hours of sleep'],['Другая эмоция — напиши свою','Another emotion — write your own'],['Другое ощущение','Another sensation'],
    ['Начни вводить страну','Start typing a country'],['Страна','Country'],['Поддержка прямо сейчас','Support right now'],
    ['Выбери один самый лёгкий вариант поддержки. Даже небольшой шаг может немного изменить этот момент.','Choose the easiest supportive action. Even a small step may help this moment.'],
    ['Если такое состояние держится или тебе становится небезопасно оставаться с ним одной, пожалуйста, свяжись с близким человеком или специалистом.','If this feeling continues or you feel unsafe being alone with it, please contact someone you trust or a professional.'],
    ['Коротко о сегодняшнем дне','A short reflection on today'],['Что было хорошего','What was good'],
    ['Пока недостаточно контекста для вывода о возможных связях — это нормально.','There is not enough context to identify possible connections yet — that is okay.'],
    ['Если такое состояние держится несколько дней, можно поговорить с близким человеком или специалистом.','If this continues for several days, consider talking to someone you trust or a professional.'],
    ['Выбрать дату','Choose a date'],['Коммуналка','Utilities'],['Кредит','Credit'],['Английский/обучение','English / learning'],['Связь','Phone'],
    ['Путешествия','Travel'],['Красота','Beauty'],['Быт','Household'],['Родители','Parents'],['Скрыть сумму','Hide amount'],['Показать сумму','Show amount'],
    ['до максимума','to maximum'],['Пока нет трат в этом месяце','No expenses this month yet'],
    ['В этой фазе часто может быть меньше энергии и больше потребности в отдыхе. Лучше наблюдать за своими данными без самокритики.','This phase may come with lower energy and a greater need for rest. Observe your own patterns without self-criticism.'],
    ['В этой фазе у многих людей постепенно растёт энергия, мотивация и концентрация. Проверь, работает ли это в твоих данных.','Energy, motivation, and focus may gradually increase in this phase. See whether your own data shows this pattern.'],
    ['В этой фазе может быть больше энергии и общительности, но иногда также чувствительность или тревожность.','This phase may bring more energy and sociability, and sometimes greater sensitivity or anxiety.'],
    ['В этой фазе у некоторых людей чаще появляются раздражительность, тревожность, усталость или тяга к сладкому. Это не диагноз, а повод наблюдать паттерны.','Some people notice more irritability, anxiety, fatigue, or sugar cravings in this phase. This is not a diagnosis — just a pattern worth observing.'],
    ['В этой фазе энергия и настроение могут быть менее стабильными; иногда заметны чувствительность, изменения аппетита или сна. Это индивидуально и не обязательно проявится.','Energy and mood may be less stable in this phase, with possible sensitivity or changes in appetite or sleep. Experiences vary.'],
    ['В эти дни иногда бывают усталость, спазмы или желание снизить нагрузку. Стоит ориентироваться на своё самочувствие.','These days may bring fatigue, cramps, or a need to slow down. Follow how you feel.'],
    ['Энергия и ясность могут постепенно увеличиваться. Это возможная тенденция, а не правило.','Energy and clarity may gradually increase. This is a possible trend, not a rule.'],
    ['Иногда в это время больше энергии и желания общаться; также могут быть лёгкие физические ощущения. Всё индивидуально.','This time may bring more energy and sociability, along with mild physical sensations. Experiences vary.'],
    ['Могут быть чувствительность, раздражительность, усталость, вздутие или тяга к сладкому. Это лишь возможные ощущения, а не прогноз.','Sensitivity, irritability, fatigue, bloating, or sugar cravings may occur. These are possibilities, not a prediction.'],
  ];

  const exact = new Map(pairs.map(([from, to]) => [from.toLocaleLowerCase('ru-RU'), to]));
  const ordered = [...pairs].sort((a, b) => b[0].length - a[0].length);
  const skipSelector = '.kanban-card-title,.idea-sticky-title,.idea-sticky-desc,.wish-title,.wish-note,.personal-goal-title,.assistant-message.user,.finance-tx-name,.jnl-note,.part-note,[data-user-content]';

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function translateText(value) {
    if (!value || !/[А-Яа-яЁё]/.test(value)) return value;
    const leading = value.match(/^\s*/)?.[0] || '';
    const trailing = value.match(/\s*$/)?.[0] || '';
    const trimmed = value.trim();
    const direct = exact.get(trimmed.toLocaleLowerCase('ru-RU'));
    if (direct) return leading + direct + trailing;
    let result = trimmed;
    ordered.forEach(([from, to]) => {
      const escaped = escapeRegExp(from);
      const pattern = /^[\p{L}\p{N}_]+$/u.test(from)
        ? `(?<![\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])`
        : escaped;
      result = result.replace(new RegExp(pattern, 'giu'), to);
    });
    result = result
      .replace(/(\d+)\s+из\s+(\d+)/giu, '$1 of $2')
      .replace(/(\d+)\s+задач(?:а|и)?/giu, '$1 tasks')
      .replace(/(\d+)\s+желани(?:е|я|й)/giu, '$1 wishes')
      .replace(/(\d+)\s+цел(?:ь|и|ей)/giu, '$1 goals')
      .replace(/(\d+)\s+дн(?:я|ей)/giu, '$1 days')
      .replace(/(\d+)\s*м(?![А-Яа-яЁё])/giu, '$1m')
      .replace(/(\d+)\s+шаг(?:ов|а)?/giu, '$1 steps')
      .replace(/до\s+(\d+)/giu, 'until $1');
    return leading + result + trailing;
  }

  function shouldSkip(node) {
    const parent = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    if (!parent) return true;
    if (typeof parent.closest !== 'function') return false;
    return parent.closest('script,style,code,pre') || parent.closest(skipSelector);
  }

  function translateNode(root) {
    if (!root || shouldSkip(root)) return;
    if (root.nodeType === Node.TEXT_NODE) {
      root.nodeValue = translateText(root.nodeValue);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) {
      ['placeholder','title','aria-label','data-tip'].forEach(attribute => {
        if (!root.hasAttribute(attribute)) return;
        const current = root.getAttribute(attribute);
        const translated = translateText(current);
        if (translated !== current) root.setAttribute(attribute, translated);
      });
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let textNode;
    while ((textNode = walker.nextNode())) {
      if (!shouldSkip(textNode)) textNode.nodeValue = translateText(textNode.nodeValue);
    }
    root.querySelectorAll?.('[placeholder],[title],[aria-label],[data-tip]').forEach(element => {
      if (shouldSkip(element)) return;
      ['placeholder','title','aria-label','data-tip'].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        const current = element.getAttribute(attribute);
        const translated = translateText(current);
        if (translated !== current) element.setAttribute(attribute, translated);
      });
    });
  }

  function init() {
    document.documentElement.lang = 'en';
    translateNode(document.body);
    const observer = new MutationObserver(records => {
      records.forEach(record => {
        record.addedNodes.forEach(translateNode);
        if (record.type === 'characterData' && !shouldSkip(record.target)) {
          const translated = translateText(record.target.nodeValue);
          if (translated !== record.target.nodeValue) record.target.nodeValue = translated;
        }
        if (record.type === 'attributes') translateNode(record.target);
      });
    });
    observer.observe(document.body, { childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['placeholder','title','aria-label','data-tip'] });
    window.HaloI18n = { translate:translateText, refresh:() => translateNode(document.body) };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(init, 0), { once:true });
  } else {
    init();
  }
})();
