import { groups, topics, cheat } from '../data/course.js?v=20261225-08';

const $ = (id) => document.getElementById(id);
const STORAGE_KEYS = { theme: 'linAlThemeV3', progress: 'linAlProgressV3' };
const LETTERS = ['А', 'Б', 'В', 'Г'];
let activeTopic = 1;
let quizState = null;
let quizMode = 'bank';
let requestedGroup = null;
let flashDeck = [];
let flashIndex = 0;
let flashBack = false;
let toastTimer = null;
let mathReadyPromise = null;
let mathQueue = Promise.resolve();

const practiceVariants = {
  '4': {
    label: 'Вариант №4',
    image: 'images/exam-variant4.jpg',
    photoCaption: 'Оригинальная фотография варианта №4 · нажми, чтобы открыть в полном размере',
    note: 'Большая часть варианта читается достаточно хорошо. Условия заданий 1 и 3 на исходном снимке размыты: они восстановлены по смыслу и типу задания, а числовые данные в них являются тренировочной реконструкцией, не дословной расшифровкой.',
    questions: [
      {
        id: 'v4-1', topic: 2, title: 'Задание 1 · Комплексные числа в экспоненциальной форме', inferred: true,
        short: 'Восстановленное по смыслу тренировочное задание: действие над числами в экспоненциальной форме и ответ в тригонометрической форме.',
        q: 'Для тренировки используйте реконструированные данные: \\(z_1=2e^{i\\pi/3}\\), \\(z_2=3e^{i\\pi/6}\\). Найдите \\(z_1z_2\\) и запишите результат в тригонометрической форме.',
        answers: ['\\(6(\\cos\\frac{\\pi}{6}+i\\sin\\frac{\\pi}{6})\\)', '\\(6(\\cos\\frac{\\pi}{2}+i\\sin\\frac{\\pi}{2})\\)', '\\(5(\\cos\\frac{\\pi}{2}+i\\sin\\frac{\\pi}{2})\\)', '\\(6(\\cos\\frac{\\pi}{18}+i\\sin\\frac{\\pi}{18})\\)'], correct: 1,
        explain: 'При умножении модулей перемножаем их, а аргументы складываем: \\(2\\cdot3=6\\), \\(\\pi/3+\\pi/6=\\pi/2\\). Поэтому \\(z_1z_2=6(\\cos\\frac{\\pi}{2}+i\\sin\\frac{\\pi}{2})=6i\\).'
      },
      {
        id: 'v4-2', topic: 1, title: 'Задание 2 · Деление комплексных чисел',
        short: 'Вычислить дробь с комплексными числами.',
        q: 'Вычислите \\(\\dfrac{1+3i}{1-3i}\\).',
        answers: ['\\(\\dfrac{4}{5}+\\dfrac{3}{5}i\\)', '\\(-\\dfrac{4}{5}+\\dfrac{3}{5}i\\)', '\\(-\\dfrac{4}{5}-\\dfrac{3}{5}i\\)', '\\(\\dfrac{1}{10}+\\dfrac{3}{10}i\\)'], correct: 1,
        explain: 'Домножаем числитель и знаменатель на сопряжённое \\(1+3i\\): \\((1+3i)^2/(1+9)=(-8+6i)/10=-4/5+3i/5\\).'
      },
      {
        id: 'v4-3', topic: 6, title: 'Задание 3 · Число решений по расширенной матрице', inferred: true,
        short: 'Приблизительно восстановленная задача на совместность системы с параметром в столбце свободных членов.',
        q: 'Для тренировки примите расширенную матрицу \\(\\left[\\begin{array}{ccc|c}1&-7&4&1\\\\0&-1&3&-3\\\\0&-1&3&t\\end{array}\\right]\\). Сколько решений имеет система в зависимости от \\(t\\)?',
        answers: ['При любом \\(t\\) — единственное решение', 'При \\(t=-3\\) — бесконечно много, иначе решений нет', 'При \\(t=-3\\) — решений нет, иначе бесконечно много', 'При любом \\(t\\) — бесконечно много решений'], correct: 1,
        explain: 'Вторая и третья строки имеют одинаковые коэффициенты. Если \\(t=-3\\), строки совпадают и ранг равен 2 при трёх неизвестных — решений бесконечно много. Если \\(t\\ne-3\\), возникает противоречие \\(0=t+3\\), решений нет.'
      },
      {
        id: 'v4-4a', topic: 7, title: 'Задание 4а · Свойства определителя',
        short: 'Дано \\(\\det A=6\\), матрица третьего порядка. Сначала все элементы умножили на 2, затем переставили первый и второй столбцы.',
        q: 'Если \\(\\det A=6\\) для матрицы \\(3\\times3\\), сначала построили \\(A_1=2A\\), а затем в \\(A_1\\) поменяли местами первый и второй столбцы, каковы \\(\\det A_1\\) и \\(\\det A_2\\)?',
        answers: ['\\(\\det A_1=12,\\ \\det A_2=-12\\)', '\\(\\det A_1=48,\\ \\det A_2=-48\\)', '\\(\\det A_1=48,\\ \\det A_2=48\\)', '\\(\\det A_1=24,\\ \\det A_2=-24\\)'], correct: 1,
        explain: 'Для матрицы порядка 3: \\(\\det(2A)=2^3\\det A=8\\cdot6=48\\). Перестановка двух столбцов меняет знак определителя, поэтому \\(\\det A_2=-48\\).'
      },
      {
        id: 'v4-4b', topic: 7, title: 'Задание 4б · Алгебраическое дополнение',
        short: 'Для матрицы \\(A=\\begin{pmatrix}2&4&-1\\\\3&1&-2\\\\2&-2&-1\\end{pmatrix}\\) найти алгебраическое дополнение элемента \\(a_{32}\\).',
        q: 'Найдите алгебраическое дополнение \\(A_{32}\\) матрицы \\(\\begin{pmatrix}2&4&-1\\\\3&1&-2\\\\2&-2&-1\\end{pmatrix}\\).',
        answers: ['−1', '1', '5', '−5'], correct: 1,
        explain: 'Вычёркиваем третью строку и второй столбец: \\(M_{32}=\\begin{vmatrix}2&-1\\\\3&-2\\end{vmatrix}=-1\\). Тогда \\(A_{32}=(-1)^{3+2}M_{32}=1\\). Индекс элемента на фото читается не идеально; использовано наиболее вероятное чтение \\(a_{32}\\).'
      },
      {
        id: 'v4-5a', topic: 7, title: 'Задание 5а · Определитель обратной матрицы',
        short: 'Известно, что \\(\\det A=4\\).',
        q: 'Чему равен \\(\\det A^{-1}\\), если \\(\\det A=4\\)?',
        answers: ['4', '−4', '\\(\\dfrac14\\)', '0'], correct: 2,
        explain: 'Для обратимой матрицы \\(\\det(A^{-1})=1/\\det A\\). Следовательно, ответ \\(1/4\\).'
      },
      {
        id: 'v4-5b', topic: 11, title: 'Задание 5б · Обратная матрица',
        short: 'Проверить существование и найти обратную для \\(A=\\begin{pmatrix}0&0&3\\\\0&1&0\\\\5&0&0\\end{pmatrix}\\).',
        q: 'Найдите обратную матрицу к \\(A=\\begin{pmatrix}0&0&3\\\\0&1&0\\\\5&0&0\\end{pmatrix}\\).',
        answers: [
          '\\(\\begin{pmatrix}0&0&\\frac13\\\\0&1&0\\\\\\frac15&0&0\\end{pmatrix}\\)',
          '\\(\\begin{pmatrix}0&0&\\frac15\\\\0&1&0\\\\\\frac13&0&0\\end{pmatrix}\\)',
          '\\(\\begin{pmatrix}0&0&5\\\\0&1&0\\\\3&0&0\\end{pmatrix}\\)',
          '\\(\\begin{pmatrix}\\frac13&0&0\\\\0&1&0\\\\0&0&\\frac15\\end{pmatrix}\\)'
        ], correct: 1,
        explain: 'Из \\(y=Ax\\) получаем \\(y_1=3x_3\\), \\(y_2=x_2\\), \\(y_3=5x_1\\). Значит, \\(x_1=y_3/5\\), \\(x_2=y_2\\), \\(x_3=y_1/3\\), что и даёт указанную обратную матрицу.'
      },
      {
        id: 'v4-6', topic: 6, title: 'Задание 6 · Число решений системы',
        short: 'Столбцы квадратной матрицы \\(A\\) линейно независимы.',
        q: 'Матрица \\(A\\) квадратная, её столбцы линейно независимы. Сколько решений имеет система \\(Ax=b\\) при любом фиксированном \\(b\\)?',
        answers: ['Всегда бесконечно много', 'Ровно одно', 'Либо одно, либо ни одного', 'Всегда ни одного'], correct: 1,
        explain: 'Линейная независимость всех столбцов квадратной матрицы означает \\(\\det A\\ne0\\), то есть матрица обратима. Поэтому решение \\(x=A^{-1}b\\) существует и единственно.'
      },
      {
        id: 'v4-7', topic: 20, title: 'Задание 7 · Скалярное произведение в C²',
        short: 'Проверить, возможно ли заданное равенство для стандартного эрмитова произведения.',
        q: 'Для стандартного эрмитова скалярного произведения в \\(\\mathbb C^2\\) возможно ли равенство \\((a,4a)=8+2i\\)?',
        answers: ['Да, для любого ненулевого вектора', 'Да, если координаты комплексные', 'Нет, скалярное произведение здесь должно быть вещественным', 'Нет, потому что \\(a=0\\)'], correct: 2,
        explain: 'Так как число 4 вещественное, \\((a,4a)=4(a,a)\\). Значение \\((a,a)\\) вещественно и неотрицательно, поэтому ненулевая мнимая часть \\(2i\\) невозможна.'
      },
      {
        id: 'v4-8', topic: 15, title: 'Задание 8 · Прямая в плоскости',
        short: 'Найти \\(A\\) и \\(B\\), чтобы прямая лежала в заданной плоскости.',
        q: 'При каких \\(A\\) и \\(B\\) прямая \\(x=B-t,\\ y=4-3t,\\ z=2+t\\) целиком лежит в плоскости \\(2x-y+Az+4=0\\)?',
        answers: ['\\(A=1,\\ B=-1\\)', '\\(A=-1,\\ B=1\\)', '\\(A=2,\\ B=0\\)', '\\(A=-3,\\ B=2\\)'], correct: 1,
        explain: 'Подставляем параметризацию: \\(2(B-t)-(4-3t)+A(2+t)+4=2(A+B)+(A+1)t\\). Для всех \\(t\\) оба коэффициента должны быть нулём: \\(A=-1\\), \\(B=1\\).'
      },
      {
        id: 'v4-9', topic: 24, title: 'Задание 9 · Метод наименьших квадратов',
        short: 'Найти решение МНК и вектор невязки для четырёх уравнений с двумя неизвестными.',
        q: 'Для системы \\(\\begin{cases}x_1+2x_2=0\\\\x_1-x_2=1\\\\x_1+x_2=2\\\\x_1-2x_2=1\\end{cases}\\) какой результат метода наименьших квадратов и невязка \\(r=b-A\\widehat x\\)?',
        answers: [
          '\\(\\widehat x=(1,-0.1)^T,\\ r=(-0.8,-0.1,1.1,-0.2)^T\\)',
          '\\(\\widehat x=(0,1)^T,\\ r=(2,0,1,3)^T\\)',
          '\\(\\widehat x=(1,0.1)^T,\\ r=(0.2,-0.1,0.9,0.8)^T\\)',
          '\\(\\widehat x=(2,-1)^T,\\ r=0\\)'
        ], correct: 0,
        explain: 'Нормальные уравнения дают \\(A^TA=\\begin{pmatrix}4&0\\\\0&10\\end{pmatrix}\\), \\(A^Tb=(4,-1)^T\\), поэтому \\(\\widehat x=(1,-0.1)^T\\). Далее \\(A\\widehat x=(0.8,1.1,0.9,1.2)^T\\), и \\(r=b-A\\widehat x=(-0.8,-0.1,1.1,-0.2)^T\\).'
      },
      {
        id: 'v4-10', topic: 13, title: 'Задание 10 · Длина векторного произведения',
        short: 'Даны \\(a=2m-n\\), \\(b=4m+n\\), длины \\(m,n\\) и угол между ними.',
        q: 'Если \\(a=2m-n\\), \\(b=4m+n\\), \\(|m|=3\\), \\(|n|=1\\), угол между \\(m\\) и \\(n\\) равен \\(2\\pi/3\\), найдите \\(|[a,b]|\\).',
        answers: ['\\(9\\sqrt3\\)', '\\(18\\)', '\\(3\\sqrt3\\)', '\\(9\\)'], correct: 0,
        explain: 'По билинейности и кососимметричности \\([a,b]=[2m-n,4m+n]=6[m,n]\\). Поэтому \\(|[a,b]|=6\\cdot3\\cdot1\\cdot\\sin(2\\pi/3)=9\\sqrt3\\).'
      }
    ]
  },
  '5': {
    label: 'Вариант №5',
    image: 'images/exam-variant5.jpg',
    photoCaption: 'Оригинальная фотография варианта №5 · нажми, чтобы открыть в полном размере',
    note: 'Условия варианта №5 читаются заметно лучше. В задании 1 показатели прочитаны как \\(\\pi/8\\) и \\(\\pi/10\\); в задании 3 последний столбец принят равным \\((-1,4,t)^T\\). Если на оригинале эти цифры отличаются, их можно будет скорректировать.',
    questions: [
      {
        id: 'v5-1', topic: 2, title: 'Задание 1 · Произведение комплексного числа на сопряжённое',
        short: 'Даны числа в экспоненциальной форме; результат требуется записать в тригонометрической форме.',
        q: 'Даны \\(z_1=2e^{i\\pi/8}\\), \\(z_2=3e^{i\\pi/10}\\). Найдите \\(z_1\\overline{z_2}\\) и запишите ответ в тригонометрической форме.',
        answers: [
          '\\(6(\\cos\\frac{9\\pi}{40}+i\\sin\\frac{9\\pi}{40})\\)',
          '\\(6(\\cos\\frac{\\pi}{40}+i\\sin\\frac{\\pi}{40})\\)',
          '\\(5(\\cos\\frac{\\pi}{40}+i\\sin\\frac{\\pi}{40})\\)',
          '\\(6(\\cos\\frac{9\\pi}{40}-i\\sin\\frac{9\\pi}{40})\\)'
        ], correct: 1,
        explain: 'Сопряжение меняет знак аргумента: \\(\\overline{z_2}=3e^{-i\\pi/10}\\). Тогда \\(z_1\\overline{z_2}=6e^{i(\\pi/8-\\pi/10)}=6e^{i\\pi/40}\\), откуда и получается второй вариант.'
      },
      {
        id: 'v5-2', topic: 2, title: 'Задание 2 · Аргумент комплексного числа',
        short: 'Известен аргумент \\(z\\); требуется найти аргумент числа \\(-iz\\).',
        q: 'Если \\(\\arg z=\\dfrac{\\pi}{7}\\), найдите главное значение аргумента числа \\(z_1=-iz\\).',
        answers: ['\\(\\dfrac{5\\pi}{14}\\)', '\\(-\\dfrac{5\\pi}{14}\\)', '\\(\\dfrac{9\\pi}{14}\\)', '\\(-\\dfrac{9\\pi}{14}\\)'], correct: 1,
        explain: 'Множитель \\(-i\\) имеет аргумент \\(-\\pi/2\\). Поэтому \\(\\arg(-iz)=\\pi/7-\\pi/2=-5\\pi/14\\), что уже лежит в главном диапазоне.'
      },
      {
        id: 'v5-3', topic: 6, title: 'Задание 3 · Число решений системы с параметром',
        short: 'По расширенной матрице определить число решений в зависимости от параметра в свободном члене.',
        q: 'Расширенная матрица системы имеет вид \\(\\left[\\begin{array}{ccc|c}2&-3&-5&-1\\\\0&1&3&4\\\\0&1&3&t\\end{array}\\right]\\). Сколько решений имеет система?',
        answers: ['При \\(t=4\\) — единственное решение', 'При \\(t=4\\) — бесконечно много решений, при \\(t\\ne4\\) решений нет', 'При \\(t\\ne4\\) — бесконечно много решений', 'При любом \\(t\\) — ровно одно решение'], correct: 1,
        explain: 'Вторая и третья строки имеют одинаковые коэффициенты. При \\(t=4\\) они совпадают, ранг матрицы коэффициентов и расширенной матрицы равен 2 при трёх неизвестных — решений бесконечно много. При \\(t\\ne4\\) получаем противоречие \\(0= t-4\\), поэтому решений нет.'
      },
      {
        id: 'v5-4a', topic: 7, title: 'Задание 4а · Преобразования определителя',
        short: 'Дано \\(\\det A=30\\). Последний столбец разделили на 3, затем поменяли местами первую и последнюю строки.',
        q: 'Если \\(\\det A=30\\), из матрицы \\(A\\) получили \\(A_1\\), разделив последний столбец на 3, а затем из \\(A_1\\) перестановкой первой и последней строк получили \\(A_2\\). Найдите \\(\\det A_1\\) и \\(\\det A_2\\).',
        answers: ['\\(10\\) и \\(10\\)', '\\(90\\) и \\(-90\\)', '\\(10\\) и \\(-10\\)', '\\(30\\) и \\(-30\\)'], correct: 2,
        explain: 'Умножение одного столбца на \\(1/3\\) умножает определитель на \\(1/3\\): \\(\\det A_1=10\\). Перестановка двух строк меняет знак: \\(\\det A_2=-10\\).'
      },
      {
        id: 'v5-4b', topic: 7, title: 'Задание 4б · Определитель матрицы четвёртого порядка',
        short: 'Вычислить определитель матрицы с нулевым нижним левым блоком.',
        q: 'Найдите определитель \\(\\begin{pmatrix}5&1&-7&2\\\\4&0&3&-1\\\\0&0&1&2\\\\0&0&5&-2\\end{pmatrix}\\).',
        answers: ['\\(-48\\)', '12', '48', '−12'], correct: 2,
        explain: 'Матрица блочно-верхнетреугольная. Определитель равен произведению определителей диагональных блоков: \\(\\begin{vmatrix}5&1\\\\4&0\\end{vmatrix}\\cdot\\begin{vmatrix}1&2\\\\5&-2\\end{vmatrix}=(-4)(-12)=48\\).'
      },
      {
        id: 'v5-5a', topic: 11, title: 'Задание 5а · Обратимость произведения AA*',
        short: 'Известен комплексный определитель матрицы \\(A\\); проверить существование обратной у \\(AA^*\\).',
        q: 'Известно, что \\(\\det A=2+5i\\), где \\(A\\) — квадратная комплексная матрица, а \\(A^*\\) — эрмитово-сопряжённая матрица. Верно ли, что \\(AA^*\\) обратима?',
        answers: ['Нет, потому что \\(A^*\\) не совпадает с \\(A\\)', 'Да, так как \\(\\det(AA^*)=29\\ne0\\)', 'Нет, так как определитель комплексный', 'Да, только если \\(\\det A=1\\)'], correct: 1,
        explain: 'Так как \\(\\det A^*=\\overline{\\det A}=2-5i\\), то \\(\\det(AA^*)=(2+5i)(2-5i)=4+25=29\\ne0\\). Следовательно, обратная матрица существует.'
      },
      {
        id: 'v5-5b', topic: 11, title: 'Задание 5б · Обратная матрица',
        short: 'Найти обратную матрицу к \\(A=\\begin{pmatrix}4&0&0\\\\0&0&-2\\\\0&-1&0\\end{pmatrix}\\).',
        q: 'Найдите \\(A^{-1}\\), если \\(A=\\begin{pmatrix}4&0&0\\\\0&0&-2\\\\0&-1&0\\end{pmatrix}\\).',
        answers: [
          '\\(\\begin{pmatrix}\\frac14&0&0\\\\0&0&-1\\\\0&-\\frac12&0\\end{pmatrix}\\)',
          '\\(\\begin{pmatrix}\\frac14&0&0\\\\0&0&-\\frac12\\\\0&-1&0\\end{pmatrix}\\)',
          '\\(\\begin{pmatrix}4&0&0\\\\0&0&-1\\\\0&-2&0\\end{pmatrix}\\)',
          '\\(\\begin{pmatrix}\\frac14&0&0\\\\0&0&\\frac12\\\\0&1&0\\end{pmatrix}\\)'
        ], correct: 0,
        explain: 'Из системы \\(y=Ax\\): \\(y_1=4x_1\\), \\(y_2=-2x_3\\), \\(y_3=-x_2\\). Значит, \\(x_1=y_1/4\\), \\(x_2=-y_3\\), \\(x_3=-y_2/2\\). Эти выражения задают первую матрицу.'
      },
      {
        id: 'v5-6', topic: 17, title: 'Задание 6 · Линейная зависимость векторов',
        short: 'Дано, что \\(a,b,c\\) линейно независимы. Проверить независимость набора, содержащего \\(a-2b\\).',
        q: 'Векторы \\(a,b,c\\) линейно независимы. Могут ли векторы \\(a,\\ a-2b,\\ b\\) быть линейно независимыми?',
        answers: ['Да, если \\(a,b,c\\) независимы', 'Да, если \\(a\\ne b\\)', 'Нет, поскольку \\(a-2b\\) выражается через \\(a\\) и \\(b\\)', 'Нет только при \\(a=2b\\)'], correct: 2,
        explain: 'Между тремя векторами есть нетривиальная линейная связь: \\((a-2b)-a+2b=0\\). Поэтому набор линейно зависим при любых \\(a,b\\), независимо от условия о векторе \\(c\\).'
      },
      {
        id: 'v5-7', topic: 19, title: 'Задание 7 · Проверка базиса в R³',
        short: 'Даны четыре вектора в трёхмерном пространстве.',
        q: 'Даны \\(a=(2,0,1)^T\\), \\(b=(1,-1,5)^T\\), \\(c=(6,0,3)^T\\), \\(d=(0,0,1)^T\\). Образуют ли они базис в \\(\\mathbb R^3\\)?',
        answers: ['Да, любые четыре вектора могут образовать базис', 'Нет, в базисе \\(\\mathbb R^3\\) должно быть ровно три вектора', 'Да, если один из векторов нулевой', 'Нет, потому что все четыре вектора имеют целые координаты'], correct: 1,
        explain: 'В пространстве \\(\\mathbb R^3\\) базис содержит ровно три линейно независимых вектора. Четыре вектора не могут быть базисом; кроме того, здесь \\(c=3a\\), поэтому набор заведомо зависим.'
      },
      {
        id: 'v5-8', topic: 16, title: 'Задание 8 · Параллельность прямой плоскости',
        short: 'Найти параметр направления прямой, параллельной заданной плоскости.',
        q: 'При каком значении \\(a\\) прямая \\(\\dfrac{x+2}{2}=\\dfrac{y-1}{-2}=\\dfrac{z+1}{a}\\) параллельна плоскости \\(-x+y+2z+1=0\\)?',
        answers: ['\\(a=-2\\)', '\\(a=0\\)', '\\(a=2\\)', '\\(a=4\\)'], correct: 2,
        explain: 'Направляющий вектор прямой \\((2,-2,a)\\), нормаль плоскости \\((-1,1,2)\\). Для параллельности их скалярное произведение равно нулю: \\(-2-2+2a=0\\), откуда \\(a=2\\).'
      },
      {
        id: 'v5-9', topic: 24, title: 'Задание 9 · Метод наименьших квадратов',
        short: 'Аппроксимировать четыре экспериментальные точки линейной функцией \\(y=c_1+c_2x\\).',
        q: 'Для точек \\(x_i=(-2,-1,1,2)\\), \\(y_i=(-2,1,4,6)\\) найдите коэффициенты прямой \\(y=c_1+c_2x\\), минимизирующей сумму квадратов невязок.',
        answers: ['\\(c_1=\\frac94,\\ c_2=\\frac{19}{10}\\)', '\\(c_1=\\frac{19}{10},\\ c_2=\\frac94\\)', '\\(c_1=2,\\ c_2=1\\)', '\\(c_1=\\frac94,\\ c_2=\\frac{10}{19}\\)'], correct: 0,
        explain: 'Так как \\(\\sum x_i=0\\), получаем \\(c_1=\\overline y=9/4\\). Далее \\(c_2=\\frac{\\sum x_i y_i}{\\sum x_i^2}=\\frac{19}{10}\\). Искомая прямая: \\(y=\\frac94+\\frac{19}{10}x\\).'
      },
      {
        id: 'v5-10', topic: 5, title: 'Задание 10 · Симметричность произведения AAᵀ',
        short: 'Доказать, что произведение вещественной матрицы на транспонированную симметрично.',
        q: 'Пусть \\(A\\) — вещественная матрица подходящего размера. Какое равенство доказывает, что \\(AA^T\\) симметрична?',
        answers: ['\\((AA^T)^T=A^TA\\)', '\\((AA^T)^T=AA^T\\)', '\\((AA^T)^T=A^2\\)', '\\((AA^T)^T=A^TA^T\\)'], correct: 1,
        explain: 'Используем свойство транспонирования произведения: \\((BC)^T=C^TB^T\\). Поэтому \\((AA^T)^T=(A^T)^TA^T=AA^T\\), то есть матрица равна своей транспонированной.'
      }
    ]
  }
};
let activePracticeVariant = '4';

function loadJSON(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch { return fallback; }
}
function saveJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode / storage disabled */ } }
let completed = new Set(loadJSON(STORAGE_KEYS.progress, []));

function htmlEscape(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function shuffle(items) {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
function topicQuestionPool(group = null) {
  return topics
    .filter((topic) => group === null || topic.group === group)
    .flatMap((topic) => topic.quiz.map((item, index) => ({
      id: `topic-${topic.id}-${index}`, topic: topic.id, topicTitle: topic.title,
      q: item[0], answers: item[1], correct: item[2], explain: item[3]
    })));
}
function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function showView(name) {
  const valid = ['home', 'topics', 'topic', 'quiz', 'cards', 'cheatsheet', 'practice'];
  const view = valid.includes(name) ? name : 'home';
  document.querySelectorAll('.view').forEach((section) => {
    const active = section.id === `view-${view}`;
    section.hidden = !active;
    section.classList.toggle('active', active);
  });
  const titles = { home:'Главная', topics:'Вопросы зачёта', topic:`Вопрос ${activeTopic}`, quiz:'Тестирование', cards:'Карточки', cheatsheet:'Шпаргалка формул', practice:'Реальный вариант' };
  $('crumbTitle').textContent = titles[view];
  document.querySelectorAll('.nav-link[data-view], .mobile-nav-item[data-view]').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === view || (view === 'topic' && button.dataset.view === 'topics'));
  });
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function toggleMenu() {
  const open = !$('sidebar').classList.contains('open');
  $('sidebar').classList.toggle('open', open);
  $('mobileScrim').hidden = !open;
  document.querySelector('.mobile-menu-button').setAttribute('aria-expanded', String(open));
}
function closeMenu() {
  $('sidebar').classList.remove('open');
  $('mobileScrim').hidden = true;
  document.querySelector('.mobile-menu-button').setAttribute('aria-expanded', 'false');
}

function renderNavigation() {
  $('topicNavigation').innerHTML = groups.map((group) => `
    <div class="topic-nav-group-label">${htmlEscape(group.name)}</div>
    ${group.ids.map((id) => {
      const topic = topics[id - 1];
      const isDone = completed.has(id);
      return `<button type="button" class="topic-link ${isDone ? 'done' : ''} ${activeTopic === id ? 'current' : ''}" data-action="open-topic" data-id="${id}"><span class="topic-number">${String(id).padStart(2,'0')}</span><span>${htmlEscape(topic.title)}</span>${isDone ? '<span aria-label="Изучено">✓</span>' : ''}</button>`;
    }).join('')}
  `).join('');
}
function renderGroups() {
  $('groupsGrid').innerHTML = groups.map((group, index) => {
    const done = group.ids.filter((id) => completed.has(id)).length;
    const pct = Math.round(done / group.ids.length * 100);
    return `<button type="button" class="group-card" data-action="filter-group" data-group="${index}">
      <span class="group-icon">${htmlEscape(group.icon)}</span>
      <div class="group-card-copy"><h3>${htmlEscape(group.name)}</h3><p>${htmlEscape(group.desc)}</p>
      <span class="group-meta"><span>Вопросы ${htmlEscape(group.range)}</span><span>${done}/${group.ids.length} готово</span><span class="mini-progress"><span style="width:${pct}%"></span></span></span></div>
    </button>`;
  }).join('');
}
function renderTopicGrid(search = '', target = 'homeTopicGrid', group = null) {
  const query = search.trim().toLocaleLowerCase('ru');
  const items = topics.filter((topic) => {
    const matchesGroup = group === null || topic.group === group;
    const matchesSearch = !query || `${topic.title} ${topic.short} ${topic.plan}`.toLocaleLowerCase('ru').includes(query);
    return matchesGroup && matchesSearch;
  });
  $(target).innerHTML = items.length ? items.map((topic) => `
    <button type="button" class="topic-card ${completed.has(topic.id) ? 'done' : ''}" data-action="open-topic" data-id="${topic.id}">
      <span class="topic-card-head"><span class="topic-card-number">ВОПРОС ${String(topic.id).padStart(2,'0')}</span><span class="topic-done">${completed.has(topic.id) ? '✓' : ''}</span></span>
      <h3>${htmlEscape(topic.title)}</h3><p>${htmlEscape(topic.short)}</p><span class="topic-tag">${htmlEscape(groups[topic.group].name)}</span>
    </button>`).join('') : '<div class="empty-state">По этому запросу ничего не найдено.</div>';
}
function updateProgress() {
  const count = completed.size;
  $('statDone').textContent = String(count);
  $('topProgressText').textContent = `${count} / 24 тем`;
  $('topProgress').style.width = `${count / 24 * 100}%`;
  $('statQuiz').textContent = String(topicQuestionPool().length);
}
function renderTopic(id) {
  const topic = topics[id - 1];
  if (!topic) return;
  activeTopic = id;
  $('topicDetail').innerHTML = `
    <article class="topic-panel">
      <header class="topic-header">
        <div class="topic-badge">${String(id).padStart(2,'0')}</div>
        <div class="topic-header-main"><h1>${htmlEscape(topic.title)}</h1><div class="topic-meta">${htmlEscape(groups[topic.group].name)} · вопрос ${id} из 24</div></div>
        <div class="topic-head-actions"><button class="outline-button" type="button" data-action="prev-topic">← Назад</button><button class="outline-button" type="button" data-action="next-topic">Далее →</button></div>
      </header>
      <div class="topic-layout">
        <article class="topic-body">
          <div class="callout"><strong>План ответа:</strong> ${htmlEscape(topic.plan)}</div>
          ${topic.theory}
          <h3>Разобранный пример</h3><div class="example"><div class="example-label">ПРИМЕР</div>${topic.example}</div>
          <h3>Формулы для запоминания</h3>${topic.formula}
          <div class="topic-footer">
            <button type="button" class="outline-button" data-action="prev-topic">← Предыдущий вопрос</button>
            <button type="button" class="button ${completed.has(id) ? 'secondary' : 'primary'}" data-action="toggle-complete" data-id="${id}">${completed.has(id) ? '✓ Тема изучена' : 'Отметить как изученную'}</button>
            <button type="button" class="outline-button" data-action="next-topic">Следующий вопрос →</button>
          </div>
        </article>
        <aside class="topic-aside">
          <section class="aside-card"><h3>Что важно запомнить</h3><div class="key-list">${topic.keys.map((item) => `<div class="key-item"><strong>${htmlEscape(item[0])}</strong>${htmlEscape(item[1])}</div>`).join('')}</div></section>
          <section class="aside-card"><h3>Самопроверка</h3><p>Попробуй восстановить эти пункты без подсказки:</p><ol>${topic.plan.split(';').map((item) => `<li>${htmlEscape(item.trim())}</li>`).join('')}</ol><button type="button" class="button primary full-width" data-action="start-group-quiz" data-group="${topic.group}">Тест по блоку</button></section>
        </aside>
      </div>
    </article>`;
  renderNavigation();
  showView('topic');
  typesetMath($('topicDetail'));
}
function toggleComplete(id) {
  if (completed.has(id)) completed.delete(id); else completed.add(id);
  saveJSON(STORAGE_KEYS.progress, [...completed]);
  renderNavigation(); renderGroups();
  renderTopicGrid($('homeSearch')?.value || '', 'homeTopicGrid');
  renderTopicGrid($('topicSearch')?.value || '', 'allTopicGrid');
  updateProgress();
  renderTopic(id);
  showToast(completed.has(id) ? 'Тема отмечена как изученная' : 'Отметка о теме снята');
}
function filterGroup(group) {
  $('topicSearch').value = '';
  renderTopicGrid('', 'allTopicGrid', group);
  showView('topics');
}

function startQuiz(group = null) {
  quizMode = 'bank';
  requestedGroup = group;
  showView('quiz');
  renderQuizSetup();
}
function startPractice(variant = activePracticeVariant) {
  activePracticeVariant = practiceVariants[variant] ? variant : activePracticeVariant;
  quizMode = 'practice';
  requestedGroup = null;
  showView('quiz');
  renderQuizSetup();
}
function renderQuizSetup() {
  const practiceSet = practiceVariants[activePracticeVariant];
  const pool = quizMode === 'practice' ? practiceSet.questions : topicQuestionPool(requestedGroup);
  const title = quizMode === 'practice' ? `Тренировка · ${practiceSet.label}` : 'Проверь, что уже усвоено';
  const subtitle = quizMode === 'practice'
    ? `${pool.length} заданий выбранного варианта. Вопросы перемешиваются; после ответа появится пояснение.`
    : 'Вопросы перемешиваются. После каждого ответа появится пояснение, а в конце — разбор ошибок.';
  $('quizArea').innerHTML = `<div class="quiz-card">
    <div class="quiz-meta">НАСТРОЙКА ТЕСТИРОВАНИЯ</div><h2>${title}</h2><p class="intro-copy">${subtitle}</p>
    <div class="quiz-config">
      <div class="field"><label for="quizCount">Объём теста</label><select id="quizCount">${quizMode === 'practice' ? `<option value="all" selected>Все задания (${pool.length})</option><option value="5">5 случайных</option>` : `<option value="10">10 вопросов</option><option value="20" selected>20 вопросов</option><option value="all">Все вопросы (${pool.length})</option>`}</select></div>
      <div class="field"><label for="quizGroup">Раздел</label><select id="quizGroup" ${quizMode === 'practice' ? 'disabled' : ''}><option value="all" ${requestedGroup === null ? 'selected' : ''}>Весь курс (${topicQuestionPool().length})</option>${groups.map((group,index) => `<option value="${index}" ${requestedGroup === index ? 'selected' : ''}>${htmlEscape(group.name)} (${topicQuestionPool(index).length})</option>`).join('')}</select></div>
    </div>
    <div class="quiz-bottom"><span class="muted">${quizMode === 'practice' ? 'Практический вариант' : `${pool.length} вопросов доступно`}</span><button class="button primary" type="button" data-action="launch-quiz">Начать тест <span>→</span></button></div>
  </div>`;
  const groupSelect = $('quizGroup');
  if (groupSelect && quizMode === 'bank') groupSelect.addEventListener('change', () => {
    const selected = groupSelect.value === 'all' ? null : Number(groupSelect.value);
    const countOption = [...$('quizCount').options].find((option) => option.value === 'all');
    if (countOption) countOption.textContent = `Все вопросы (${topicQuestionPool(selected).length})`;
  });
}
function launchQuiz() {
  const group = quizMode === 'practice' ? null : ($('quizGroup').value === 'all' ? null : Number($('quizGroup').value));
  const pool = shuffle(quizMode === 'practice' ? practiceVariants[activePracticeVariant].questions : topicQuestionPool(group));
  if (!pool.length) { showToast('В этом разделе пока нет вопросов'); return; }
  const selectedCount = $('quizCount').value;
  const count = selectedCount === 'all' ? pool.length : Math.max(1, Math.min(pool.length, Number(selectedCount) || 10));
  quizState = { mode: quizMode, practiceVariant: activePracticeVariant, questions: pool.slice(0, count), index: 0, correct: 0, answers: [], answered: false };
  renderQuizQuestion();
}
function renderQuizQuestion() {
  const state = quizState;
  if (!state || !state.questions.length) return;
  const question = state.questions[state.index];
  state.answered = false;
  const title = question.topicTitle || question.title || `Вопрос ${question.topic}`;
  $('quizArea').innerHTML = `<article class="quiz-card">
    <div class="quiz-qmeta-row"><span class="quiz-meta">ВОПРОС ${state.index + 1} ИЗ ${state.questions.length}</span><span class="muted" style="font-size:10px">Верно: ${state.correct}</span></div>
    <div class="quiz-progress"><span style="width:${state.index / state.questions.length * 100}%"></span></div>
    <div class="quiz-meta">${state.mode === 'practice' ? htmlEscape(question.title) : `ТЕМА ${question.topic}: ${htmlEscape(title)}`}</div>
    <div class="quiz-question">${question.q}</div>
    <div class="answers">${question.answers.map((answer,index) => `<button type="button" class="answer-option" data-action="choose-answer" data-index="${index}"><span class="answer-letter">${LETTERS[index] || index + 1}</span><span>${answer}</span></button>`).join('')}</div>
    <div id="quizExplanation" aria-live="polite"></div>
    <div class="quiz-bottom"><span class="muted" style="font-size:9px">Выбери один вариант ответа</span><button type="button" class="button primary" id="quizNext" data-action="next-question" hidden>${state.index === state.questions.length - 1 ? 'Показать результат' : 'Следующий вопрос →'}</button></div>
  </article>`;
  typesetMath($('quizArea'));
}
function chooseAnswer(index) {
  const state = quizState;
  if (!state || state.answered) return;
  const question = state.questions[state.index];
  if (!Number.isInteger(index) || index < 0 || index >= question.answers.length) return;
  state.answered = true;
  const correct = index === question.correct;
  if (correct) state.correct++;
  state.answers.push({ question, selected: index, correct });
  document.querySelectorAll('.answer-option').forEach((button) => {
    const position = Number(button.dataset.index);
    button.disabled = true;
    if (position === question.correct) button.classList.add('correct');
    if (position === index && !correct) button.classList.add('wrong');
  });
  $('quizExplanation').innerHTML = `<div class="explanation-box ${correct ? 'good' : 'bad'}"><strong>${correct ? 'Верно.' : 'Неверно.'}</strong> ${question.explain}</div>`;
  const next = $('quizNext');
  next.hidden = false;
  typesetMath($('quizExplanation'));
}
function nextQuestion() {
  if (!quizState || !quizState.answered) return;
  if (quizState.index < quizState.questions.length - 1) {
    quizState.index++;
    renderQuizQuestion();
  } else renderQuizResult();
}
function renderQuizResult() {
  const state = quizState;
  if (!state) return;
  const total = state.questions.length;
  const percent = Math.round(state.correct / total * 100);
  const title = percent >= 85 ? 'Отличный результат' : percent >= 65 ? 'Хорошая база' : 'Есть что повторить';
  const wrong = state.answers.filter((answer) => !answer.correct);
  $('quizArea').innerHTML = `<article class="quiz-card">
    <div class="result-heading"><div class="quiz-meta">ТЕСТ ЗАВЕРШЁН</div><div class="quiz-score">${state.correct} / ${total}</div><h2>${title}</h2><p class="muted" style="font-size:11px">Правильных ответов: ${percent}%. ${percent >= 85 ? 'Можно закрепить результат более сложными задачами.' : 'Открой разбор ошибок и повтори соответствующие темы.'}</p><div class="quiz-progress"><span style="width:${percent}%"></span></div></div>
    <div class="review-list">${wrong.length ? wrong.map((answer) => `<div class="review-card"><strong>${htmlEscape(answer.question.title || `Вопрос ${answer.question.topic}: ${answer.question.q}`)}</strong><span>Твой ответ: ${answer.question.answers[answer.selected]}</span><br><span class="review-correct">Правильный ответ: ${answer.question.answers[answer.question.correct]}</span><br>${answer.question.explain}${answer.question.topic ? `<div style="margin-top:8px"><button type="button" class="outline-button" data-action="open-topic" data-id="${answer.question.topic}">Повторить тему →</button></div>` : ''}</div>`).join('') : '<div class="review-card"><strong>Ошибок нет!</strong>Все ответы верны.</div>'}</div>
    <div class="quiz-bottom" style="justify-content:center;flex-wrap:wrap;margin-top:22px"><button type="button" class="button primary" data-action="retry-quiz">Пройти ещё раз</button><button type="button" class="outline-button" data-action="navigate" data-view="topics">К списку тем</button></div>
  </article>`;
  typesetMath($('quizArea'));
}

function resetFlashCards() {
  flashDeck = shuffle(topics.map((topic) => ({
    topic: topic.id,
    front: topic.title,
    back: `${topic.plan}\n\n${topic.keys.map(([key,value]) => `${key}: ${value}`).join('\n')}`
  })));
  flashIndex = 0; flashBack = false;
  renderFlashCard();
}
function renderFlashCard() {
  if (!flashDeck.length) resetFlashCards();
  const card = flashDeck[flashIndex];
  $('flashArea').innerHTML = `<div class="flash-card" role="button" tabindex="0" data-action="flip-card" aria-label="Перевернуть карточку">
    <div class="flash-label">${flashBack ? 'ОТВЕТ' : 'ВОПРОС'} · ТЕМА ${card.topic}</div>
    <h2>${flashBack ? 'План ответа и главное' : htmlEscape(card.front)}</h2>
    ${flashBack ? `<p>${htmlEscape(card.back).replace(/\n/g,'<br>')}</p>` : '<p>Вспомни определение, основные свойства и формулы. Затем нажми на карточку, чтобы увидеть план ответа.</p>'}
    <div class="flash-hint">Нажми на карточку, чтобы ${flashBack ? 'вернуться к вопросу' : 'увидеть ответ'}</div>
  </div><div class="flash-controls"><button type="button" class="outline-button" data-action="flash-prev">← Назад</button><span class="flash-count">${flashIndex + 1} / ${flashDeck.length}</span><button type="button" class="outline-button" data-action="flash-next">Далее →</button><button type="button" class="outline-button" data-action="shuffle-cards">↻ Перемешать</button><button type="button" class="button primary small" data-action="open-topic" data-id="${card.topic}">Открыть теорию</button></div>`;
}
function renderCheatsheet() {
  $('cheatGrid').innerHTML = cheat.map((group) => `<article class="cheat-card"><h3>${htmlEscape(group.title)}</h3>${group.formulas.map((formula) => `<div class="math-block" data-tex="${htmlEscape(formula)}"></div>`).join('')}</article>`).join('');
  $('cheatGrid').querySelectorAll('.math-block').forEach((element) => {
    const tex = element.dataset.tex || '';
    element.dataset.rawTex = tex;
    element.textContent = `\\[${tex}\\]`;
  });
  typesetMath($('cheatGrid'));
}
function renderPracticeTasks() {
  const variant = practiceVariants[activePracticeVariant];
  if (!variant) return;
  $('practiceVariantControls').innerHTML = Object.entries(practiceVariants).map(([id,item]) => `<button type="button" class="practice-variant-tab ${id === activePracticeVariant ? 'active' : ''}" data-action="select-practice-variant" data-variant="${id}" aria-pressed="${id === activePracticeVariant}"><span>${htmlEscape(item.label)}</span><small>${item.questions.length} заданий</small></button>`).join('');
  $('practicePhoto').src = variant.image;
  $('practicePhoto').alt = `Фотография экзаменационного ${variant.label.toLowerCase()}`;
  $('practicePhotoLink').href = variant.image;
  $('practicePhotoCaption').textContent = variant.photoCaption;
  $('practiceAccuracyNote').innerHTML = `<strong>О точности расшифровки</strong><p>${variant.note}</p>`;
  $('practiceStartButton').textContent = `Начать тренировку · ${variant.label} →`;
  $('practiceTaskList').innerHTML = variant.questions.map((question,index) => `<article class="practice-task"><div class="practice-task-head"><span class="task-number">${index + 1}</span><span class="task-status ${question.inferred ? 'reconstructed' : ''}">${question.inferred ? 'Восстановлено по смыслу' : 'По фотографии'}</span></div><h3>${htmlEscape(question.title)}</h3><p>${question.short}</p></article>`).join('');
  typesetMath($('view-practice'));
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  try { localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light'); } catch { /* storage disabled */ }
  $('themeIcon').textContent = isDark ? '☀' : '☾';
  $('themeLabel').textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
  $('themeButton').setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
  $('themeButton').setAttribute('aria-pressed', String(isDark));
  document.querySelector('meta[name="theme-color"]').content = isDark ? '#0c1421' : '#f3f5fa';
}
function toggleTheme() { applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); }
function initTheme() {
  let saved = 'light';
  try { saved = localStorage.getItem(STORAGE_KEYS.theme) || 'light'; } catch { /* storage disabled */ }
  applyTheme(saved);
}

function prepareMath(root) {
  if (!root) return;
  root.querySelectorAll('.formula').forEach((element) => {
    if (element.dataset.mathPrepared === 'true' || element.querySelector('mjx-container')) return;
    if (element.querySelector('.tex-source')) {
      const texNode = element.querySelector('.tex-source');
      const tex = texNode.textContent.trim();
      element.dataset.rawTex = tex;
      element.textContent = `\\[${tex}\\]`;
      element.dataset.mathPrepared = 'true';
      return;
    }
    const raw = (element.textContent || '').replace(/\s+/g,' ').trim();
    if (!raw) return;
    element.dataset.rawTex = raw;
    // Mixed Russian annotations remain readable text; pure expressions are typeset by MathJax.
    if (!/[А-Яа-яЁё]/.test(raw)) {
      element.textContent = `\\[${raw}\\]`;
    } else {
      element.textContent = raw;
      element.classList.add('formula-annotated');
    }
    element.dataset.mathPrepared = 'true';
  });
}
async function waitForMathJax() {
  if (mathReadyPromise) return mathReadyPromise;
  mathReadyPromise = new Promise((resolve) => {
    const start = Date.now();
    const poll = () => {
      if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') return resolve(true);
      if (Date.now() - start > 8500) return resolve(false);
      setTimeout(poll, 120);
    };
    poll();
  });
  return mathReadyPromise;
}
async function typesetMath(root) {
  if (!root) return;
  prepareMath(root);
  const ready = await waitForMathJax();
  if (!ready) {
    root.querySelectorAll('[data-raw-tex]').forEach((element) => {
      if (element.classList.contains('math-block')) element.textContent = element.dataset.rawTex;
    });
    const status = $('mathStatus');
    if (status) status.textContent = 'Формулы показаны текстом: MathJax недоступен';
    return;
  }
  mathQueue = mathQueue.then(async () => {
    try {
      await window.MathJax.startup.promise;
      window.MathJax.typesetClear([root]);
      await window.MathJax.typesetPromise([root]);
      const status = $('mathStatus');
      if (status) status.textContent = 'Формулы отображаются через MathJax';
    } catch (error) {
      console.warn('MathJax render error', error);
      const status = $('mathStatus');
      if (status) status.textContent = 'Часть формул не удалось отобразить';
    }
  });
  return mathQueue;
}
function handleAction(button) {
  const action = button.dataset.action;
  switch (action) {
    case 'navigate': showView(button.dataset.view); break;
    case 'toggle-menu': toggleMenu(); break;
    case 'close-menu': closeMenu(); break;
    case 'toggle-theme': toggleTheme(); break;
    case 'open-topic': renderTopic(Number(button.dataset.id)); break;
    case 'filter-group': filterGroup(Number(button.dataset.group)); break;
    case 'toggle-complete': toggleComplete(Number(button.dataset.id)); break;
    case 'prev-topic': renderTopic(activeTopic === 1 ? 24 : activeTopic - 1); break;
    case 'next-topic': renderTopic(activeTopic === 24 ? 1 : activeTopic + 1); break;
    case 'start-quiz': startQuiz(); break;
    case 'start-group-quiz': startQuiz(Number(button.dataset.group)); break;
    case 'start-practice': startPractice(); break;
    case 'select-practice-variant': activePracticeVariant = practiceVariants[button.dataset.variant] ? button.dataset.variant : '4'; renderPracticeTasks(); break;
    case 'launch-quiz': launchQuiz(); break;
    case 'choose-answer': chooseAnswer(Number(button.dataset.index)); break;
    case 'next-question': nextQuestion(); break;
    case 'retry-quiz': if (quizState?.mode === 'practice') startPractice(quizState.practiceVariant); else startQuiz(); break;
    case 'flip-card': flashBack = !flashBack; renderFlashCard(); break;
    case 'flash-prev': flashIndex = (flashIndex - 1 + flashDeck.length) % flashDeck.length; flashBack = false; renderFlashCard(); break;
    case 'flash-next': flashIndex = (flashIndex + 1) % flashDeck.length; flashBack = false; renderFlashCard(); break;
    case 'shuffle-cards': resetFlashCards(); break;
    default: break;
  }
}

document.addEventListener('click', (event) => {
  const actionButton = event.target.closest('[data-action]');
  if (actionButton && !actionButton.disabled) handleAction(actionButton);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.flash-card')) {
    event.preventDefault(); flashBack = !flashBack; renderFlashCard();
  }
});
$('homeSearch').addEventListener('input', (event) => renderTopicGrid(event.target.value, 'homeTopicGrid'));
$('topicSearch').addEventListener('input', (event) => renderTopicGrid(event.target.value, 'allTopicGrid'));

function init() {
  initTheme();
  renderNavigation();
  renderGroups();
  renderTopicGrid('', 'homeTopicGrid');
  renderTopicGrid('', 'allTopicGrid');
  renderPracticeTasks();
  renderCheatsheet();
  resetFlashCards();
  updateProgress();
}
init();
