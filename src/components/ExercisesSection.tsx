'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useFileSystemStore } from '@/stores/fileSystemStore';
import { toast } from 'sonner';
import {
  Star, CheckCircle2, XCircle, ArrowRight, RotateCcw,
  Trophy, Target, BookOpen, Lightbulb, ChevronRight,
} from 'lucide-react';

// ============================================
// EXERCISE 1: File Type Quiz
// ============================================
interface FileTypeQuestion {
  fileName: string;
  correctAnswer: string;
  options: string[];
  explanation: string;
}

const fileTypeQuestions: FileTypeQuestion[] = [
  {
    fileName: 'отчёт.docx',
    correctAnswer: 'Документ Word',
    options: ['Документ Word', 'Таблица Excel', 'Презентация', 'PDF-документ'],
    explanation: 'Расширение .docx указывает на документ, созданный в Microsoft Word.',
  },
  {
    fileName: 'фото.png',
    correctAnswer: 'Изображение PNG',
    options: ['Аудиофайл', 'Изображение PNG', 'Видеофайл', 'Текстовый файл'],
    explanation: 'Расширение .png означает формат изображения PNG (Portable Network Graphics).',
  },
  {
    fileName: 'песня.mp3',
    correctAnswer: 'Аудиофайл MP3',
    options: ['Видеофайл', 'Изображение', 'Аудиофайл MP3', 'Программа'],
    explanation: 'Расширение .mp3 указывает на аудиофайл в формате MP3.',
  },
  {
    fileName: 'данные.xlsx',
    correctAnswer: 'Таблица Excel',
    options: ['Документ Word', 'Таблица Excel', 'Архив', 'База данных'],
    explanation: 'Расширение .xlsx принадлежит таблицам Microsoft Excel.',
  },
  {
    fileName: 'клип.mp4',
    correctAnswer: 'Видеофайл MP4',
    options: ['Аудиофайл', 'Изображение', 'Программа', 'Видеофайл MP4'],
    explanation: 'Расширение .mp4 указывает на видеофайл в формате MPEG-4.',
  },
  {
    fileName: 'архив.zip',
    correctAnswer: 'Архив ZIP',
    options: ['Программа', 'Текстовый файл', 'Архив ZIP', 'Изображение'],
    explanation: 'Расширение .zip означает сжатый архивный файл.',
  },
  {
    fileName: 'слайды.pptx',
    correctAnswer: 'Презентация PowerPoint',
    options: ['Документ Word', 'Презентация PowerPoint', 'Таблица', 'Изображение'],
    explanation: 'Расширение .pptx принадлежит презентациям Microsoft PowerPoint.',
  },
  {
    fileName: 'заметки.txt',
    correctAnswer: 'Текстовый файл',
    options: ['Программа', 'Текстовый файл', 'PDF-документ', 'Аудиофайл'],
    explanation: 'Расширение .txt обозначает простой текстовый файл (plain text).',
  },
  {
    fileName: 'документ.pdf',
    correctAnswer: 'PDF-документ',
    options: ['PDF-документ', 'Документ Word', 'Изображение', 'Таблица'],
    explanation: 'Расширение .pdf — это Portable Document Format, универсальный формат документов.',
  },
  {
    fileName: 'скрипт.py',
    correctAnswer: 'Программа Python',
    options: ['Текстовый файл', 'Архив', 'Программа Python', 'Конфигурационный файл'],
    explanation: 'Расширение .py указывает на программу, написанную на языке Python.',
  },
];

// ============================================
// EXERCISE 2: Build File Name
// ============================================
interface BuildNameQuestion {
  description: string;
  correctAnswer: string;
  options: string[];
  explanation: string;
}

const buildNameQuestions: BuildNameQuestion[] = [
  {
    description: 'Текстовый документ с названием «дневник»',
    correctAnswer: 'дневник.txt',
    options: ['дневник.mp3', 'дневник.txt', 'дневник.jpg', 'дневник.mp4'],
    explanation: 'Для текстового документа используется расширение .txt.',
  },
  {
    description: 'Фотография с названием «закат» в формате JPEG',
    correctAnswer: 'закат.jpg',
    options: ['закат.docx', 'закат.wav', 'закат.jpg', 'закат.xlsx'],
    explanation: 'Для фотографий в формате JPEG используется расширение .jpg.',
  },
  {
    description: 'Презентация с названием «проект» в PowerPoint',
    correctAnswer: 'проект.pptx',
    options: ['проект.pptx', 'проект.mp3', 'проект.pdf', 'проект.zip'],
    explanation: 'Для презентаций PowerPoint используется расширение .pptx.',
  },
  {
    description: 'Музыкальная композиция «весна» в формате MP3',
    correctAnswer: 'весна.mp3',
    options: ['весна.avi', 'весна.mp3', 'весна.png', 'весна.docx'],
    explanation: 'Для аудиофайлов в формате MP3 используется расширение .mp3.',
  },
  {
    description: 'Видеоролик «праздник» в формате MP4',
    correctAnswer: 'праздник.mp4',
    options: ['праздник.txt', 'праздник.xls', 'праздник.mp4', 'праздник.zip'],
    explanation: 'Для видеофайлов в формате MP4 используется расширение .mp4.',
  },
  {
    description: 'Электронная таблица «оценки» в формате Excel',
    correctAnswer: 'оценки.xlsx',
    options: ['оценки.pdf', 'оценки.xlsx', 'оценки.mp4', 'оценки.jpg'],
    explanation: 'Для электронных таблиц Excel используется расширение .xlsx.',
  },
  {
    description: 'Программа на Python с названием «hello»',
    correctAnswer: 'hello.py',
    options: ['hello.exe', 'hello.mp3', 'hello.py', 'hello.docx'],
    explanation: 'Для программ на языке Python используется расширение .py.',
  },
  {
    description: 'Сжатый архив с названием «бэкап»',
    correctAnswer: 'бэкап.zip',
    options: ['бэкап.png', 'бэкап.zip', 'бэкап.mp3', 'бэкап.txt'],
    explanation: 'Для сжатых архивов используется расширение .zip.',
  },
];

// ============================================
// EXERCISE 3: Operation Quiz
// ============================================
interface OperationQuestion {
  scenario: string;
  correctAnswer: string;
  options: string[];
  explanation: string;
}

const operationQuestions: OperationQuestion[] = [
  {
    scenario: 'Вы выделили файл и нажали Ctrl+C, затем перешли в другую папку и нажали Ctrl+V. Какая операция была выполнена?',
    correctAnswer: 'Копирование',
    options: ['Перемещение', 'Копирование', 'Удаление', 'Создание'],
    explanation: 'Ctrl+C — это команда «Копировать», Ctrl+V — «Вставить». Исходный файл остаётся на месте, а в новой папке появляется его копия.',
  },
  {
    scenario: 'Вы нажали Ctrl+X на файл, затем перешли в другую папку и нажали Ctrl+V. Что произошло с файлом?',
    correctAnswer: 'Файл был перемещён в другую папку',
    options: ['Файл был скопирован', 'Файл был перемещён в другую папку', 'Файл был удалён', 'Файл был переименован'],
    explanation: 'Ctrl+X — это команда «Вырезать». Файл исчезает из исходной папки и появляется в целевой.',
  },
  {
    scenario: 'Вы нажали клавишу Delete на файле. Куда он попал?',
    correctAnswer: 'В Корзину',
    options: ['Файл удалён навсегда', 'В Корзину', 'На другой диск', 'В Архив'],
    explanation: 'При нажатии Delete файл перемещается в Корзину, откуда его можно восстановить.',
  },
  {
    scenario: 'Вы хотите переименовать файл «документ.txt» в «дневник.txt». Какое действие нужно выполнить?',
    correctAnswer: 'Нажать F2 или выбрать «Переименовать» в меню',
    options: ['Удалить и создать заново', 'Нажать F2 или выбрать «Переименовать» в меню', 'Использовать Ctrl+V', 'Дважды щёлкнуть по файлу'],
    explanation: 'Для переименования файла нужно нажать F2 или выбрать «Переименовать» в контекстном меню (правая кнопка мыши).',
  },
  {
    scenario: 'Что означает полный путь «C:\\Школа\\7класс\\информатика.docx»?',
    correctAnswer: 'На диске C в папке «Школа» в подпапке «7класс» лежит файл «информатика.docx»',
    options: [
      'Три разных файла',
      'Файл «информатика.docx» лежит в корневой папке',
      'На диске C в папке «Школа» в подпапке «7класс» лежит файл «информатика.docx»',
      'Папка «информатика» содержит документ «docx»',
    ],
    explanation: 'Полный путь показывает «маршрут» к файлу: диск → папка → подпапка → файл.',
  },
  {
    scenario: 'Какая разница между копированием и перемещением файла?',
    correctAnswer: 'При копировании файл остаётся в обоих местах, при перемещении — только в новом',
    options: [
      'Разницы нет',
      'При копировании файл остаётся в обоих местах, при перемещении — только в новом',
      'Перемещение быстрее копирования',
      'Копирование создаёт архив',
    ],
    explanation: 'Копирование создаёт дубликат файла в другом месте (оригинал остаётся), а перемещение переносит файл без создания копии.',
  },
];

// ============================================
// EXERCISE 4: Practical Tasks
// ============================================
interface PracticalTask {
  id: number;
  title: string;
  description: string;
  check: () => boolean;
}

function getPracticalTasks(
  files: { id: string; name: string; type: string; parentId: string | null; extension?: string }[]
): PracticalTask[] {
  return [
    {
      id: 1,
      title: 'Создайте папку «Проект»',
      description: 'В корневом каталоге создайте папку с названием «Проект»',
      check: () => files.some(f => f.name === 'Проект' && f.type === 'folder' && f.parentId === null),
    },
    {
      id: 2,
      title: 'Создайте файл «заметки.txt» в папке «Проект»',
      description: 'Откройте папку «Проект» и создайте текстовый файл «заметки»',
      check: () => {
        const projectFolder = files.find(f => f.name === 'Проект' && f.type === 'folder');
        return projectFolder && files.some(f => f.name === 'заметки' && f.type === 'file' && f.extension === 'txt' && f.parentId === projectFolder.id);
      },
    },
    {
      id: 3,
      title: 'Скопируйте «отчёт.docx» в «Проект»',
      description: 'Найдите файл «отчёт.docx» в папке «Документы» и скопируйте его в папку «Проект»',
      check: () => {
        const projectFolder = files.find(f => f.name === 'Проект' && f.type === 'folder');
        return projectFolder && files.some(f => f.name === 'отчёт' && f.type === 'file' && f.extension === 'docx' && f.parentId === projectFolder.id);
      },
    },
    {
      id: 4,
      title: 'Создайте папку «Архив»',
      description: 'В корневом каталоге создайте папку с названием «Архив»',
      check: () => files.some(f => f.name === 'Архив' && f.type === 'folder' && f.parentId === null),
    },
    {
      id: 5,
      title: 'Удалите файл «readme.txt»',
      description: 'Найдите и удалите файл «readme.txt» в корневом каталоге',
      check: () => !files.some(f => f.name === 'readme' && f.type === 'file' && f.parentId === null),
    },
  ];
}

// ============================================
// Stars Component
// ============================================
function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          className={`w-6 h-6 ${
            i <= count ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
          }`}
        />
      ))}
    </div>
  );
}

// ============================================
// Main Exercises Section
// ============================================
export default function ExercisesSection() {
  const [activeExercise, setActiveExercise] = useState<null | number>(null);
  const [completedExercises, setCompletedExercises] = useState<Record<number, number>>({});

  const exercises = [
    { id: 1, title: 'Определи тип файла', icon: Target, desc: 'Определите тип файла по его расширению', count: fileTypeQuestions.length },
    { id: 2, title: 'Собери имя файла', icon: BookOpen, desc: 'Выберите правильное полное имя файла', count: buildNameQuestions.length },
    { id: 3, title: 'Что делает эта операция?', icon: Lightbulb, desc: 'Определите операцию по описанию', count: operationQuestions.length },
    { id: 4, title: 'Практическое задание', icon: Trophy, desc: 'Выполните задания в Симуляторе', count: 5 },
  ];

  const totalStars = Object.values(completedExercises).reduce((a, b) => a + b, 0);
  const maxStars = exercises.length * 3;

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-xl font-bold text-amber-800 flex items-center gap-2">
                  <Trophy className="w-6 h-6" />
                  Твой прогресс
                </h2>
                <p className="text-amber-700 text-sm mt-1">
                  Выполняйте задания и собирайте звёзды!
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <Stars count={totalStars} />
                  <span className="text-2xl font-bold text-amber-700">{totalStars}</span>
                  <span className="text-gray-400">/ {maxStars}</span>
                </div>
              </div>
            </div>
            <Progress value={(totalStars / maxStars) * 100} className="h-3" />
          </CardContent>
        </Card>
      </motion.div>

      {!activeExercise ? (
        /* Exercise Selection */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid sm:grid-cols-2 gap-4"
        >
          {exercises.map((ex) => (
            <motion.div key={ex.id} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Card
                className="cursor-pointer border-2 border-gray-200 hover:border-emerald-300 hover:shadow-lg transition-all overflow-hidden h-full"
                onClick={() => setActiveExercise(ex.id)}
              >
                <div className="h-2 bg-gradient-to-r from-emerald-400 to-emerald-600" />
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                        <ex.icon className="w-5 h-5 text-emerald-600" />
                      </div>
                      {ex.title}
                    </CardTitle>
                    {completedExercises[ex.id] !== undefined && (
                      <Stars count={completedExercises[ex.id]} />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-sm mb-2">{ex.desc}</p>
                  <Badge variant="secondary">{ex.count} вопросов</Badge>
                  <div className="mt-3 flex items-center text-emerald-600 text-sm font-medium">
                    Начать <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        /* Active Exercise */
        <AnimatePresence mode="wait">
          <motion.div
            key={activeExercise}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Button
              variant="outline"
              onClick={() => setActiveExercise(null)}
              className="mb-4"
            >
              ← Назад к заданиям
            </Button>

            {activeExercise === 1 && (
              <QuizExercise
                questions={fileTypeQuestions}
                questionLabel={(q) => `Какой тип у файла «${q.fileName}»?`}
                onComplete={(score) => {
                  setCompletedExercises(prev => ({ ...prev, 1: score }));
                  toast.success(`Задание выполнено! ${score} из 3 звёзд`);
                }}
              />
            )}
            {activeExercise === 2 && (
              <QuizExercise
                questions={buildNameQuestions}
                questionLabel={(q) => q.description}
                onComplete={(score) => {
                  setCompletedExercises(prev => ({ ...prev, 2: score }));
                  toast.success(`Задание выполнено! ${score} из 3 звёзд`);
                }}
              />
            )}
            {activeExercise === 3 && (
              <QuizExercise
                questions={operationQuestions}
                questionLabel={(q) => q.scenario}
                onComplete={(score) => {
                  setCompletedExercises(prev => ({ ...prev, 3: score }));
                  toast.success(`Задание выполнено! ${score} из 3 звёзд`);
                }}
              />
            )}
            {activeExercise === 4 && (
              <PracticalExercise
                onComplete={(score) => {
                  setCompletedExercises(prev => ({ ...prev, 4: score }));
                  toast.success(`Практическое задание выполнено! ${score} из 3 звёзд`);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

// ============================================
// Generic Quiz Exercise Component
// ============================================
interface QuizQuestion {
  correctAnswer: string;
  options: string[];
  explanation: string;
}

function QuizExercise<T extends QuizQuestion>({
  questions,
  questionLabel,
  onComplete,
}: {
  questions: T[];
  questionLabel: (q: T) => string;
  onComplete: (stars: number) => void;
}) {
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const question = questions[currentQ];
  const progress = ((currentQ + (isAnswered ? 1 : 0)) / questions.length) * 100;

  function handleAnswer(answer: string) {
    if (isAnswered) return;
    setSelectedAnswer(answer);
    setIsAnswered(true);
    if (answer === question.correctAnswer) {
      setCorrectCount(prev => prev + 1);
    }
  }

  function handleNext() {
    if (currentQ < questions.length - 1) {
      setCurrentQ(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      const stars = Math.ceil((correctCount / questions.length) * 3);
      setIsFinished(true);
      onComplete(stars);
    }
  }

  function handleFinish() {
    const stars = Math.ceil((correctCount / questions.length) * 3);
    setIsFinished(true);
    onComplete(stars);
  }

  if (isFinished) {
    const stars = Math.ceil((correctCount / questions.length) * 3);
    const pct = Math.round((correctCount / questions.length) * 100);
    return (
      <Card className="border-2 border-emerald-200">
        <CardContent className="p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5 }}
          >
            <Trophy className="w-20 h-20 mx-auto text-amber-400 mb-4" />
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">Результаты</h2>
          <Stars count={stars} />
          <p className="text-lg mt-4 text-gray-600">
            Правильных ответов: <strong>{correctCount}</strong> из <strong>{questions.length}</strong> ({pct}%)
          </p>
          <p className="text-gray-500 mt-2">
            {pct === 100 ? '🎉 Отлично! Все ответы верны!' :
             pct >= 70 ? '👏 Хороший результат!' :
             pct >= 50 ? '👍 Неплохо, но можно лучше!' :
             '📚 Советуем повторить теорию и попробовать снова.'}
          </p>
          <Button onClick={() => {
            setCurrentQ(0);
            setSelectedAnswer(null);
            setIsAnswered(false);
            setCorrectCount(0);
            setIsFinished(false);
          }} className="mt-6 bg-emerald-600 hover:bg-emerald-700">
            <RotateCcw className="w-4 h-4 mr-2" />
            Попробовать снова
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-gray-200">
      <CardContent className="p-6">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-500">Вопрос {currentQ + 1} из {questions.length}</span>
            <Badge variant="outline">{correctCount} правильно</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question */}
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            {questionLabel(question)}
          </h3>
        </motion.div>

        {/* Options */}
        <div className="space-y-3">
          {question.options.map((option, idx) => {
            const isCorrect = option === question.correctAnswer;
            const isSelected = option === selectedAnswer;
            let variant: 'outline' | 'default' | 'destructive' | 'secondary' = 'outline';

            return (
              <motion.button
                key={option}
                whileHover={!isAnswered ? { scale: 1.01 } : undefined}
                whileTap={!isAnswered ? { scale: 0.99 } : undefined}
                className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                  isAnswered
                    ? isCorrect
                      ? 'border-emerald-400 bg-emerald-50'
                      : isSelected
                        ? 'border-red-400 bg-red-50'
                        : 'border-gray-200 opacity-50'
                    : 'border-gray-200 hover:border-emerald-300 hover:bg-emerald-50/50 cursor-pointer'
                }`}
                onClick={() => handleAnswer(option)}
                disabled={isAnswered}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                  isAnswered
                    ? isCorrect
                      ? 'bg-emerald-500 text-white'
                      : isSelected
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-100 text-gray-400'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {isAnswered ? (
                    isCorrect ? <CheckCircle2 className="w-5 h-5" /> :
                    isSelected ? <XCircle className="w-5 h-5" /> :
                    String.fromCharCode(65 + idx)
                  ) : (
                    String.fromCharCode(65 + idx)
                  )}
                </div>
                <span className={`text-sm font-medium ${
                  isAnswered
                    ? isCorrect ? 'text-emerald-800' : isSelected ? 'text-red-800' : 'text-gray-500'
                    : 'text-gray-700'
                }`}>
                  {option}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Explanation & Next */}
        <AnimatePresence>
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4"
            >
              <div className={`p-4 rounded-xl border-2 ${
                selectedAnswer === question.correctAnswer
                  ? 'border-emerald-200 bg-emerald-50'
                  : 'border-amber-200 bg-amber-50'
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  {selectedAnswer === question.correctAnswer ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-amber-600" />
                  )}
                  <span className="font-bold text-sm">
                    {selectedAnswer === question.correctAnswer ? 'Правильно!' : 'Неверно'}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{question.explanation}</p>
              </div>

              <Button
                onClick={currentQ < questions.length - 1 ? handleNext : handleFinish}
                className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700"
              >
                {currentQ < questions.length - 1 ? (
                  <>Следующий вопрос <ArrowRight className="w-4 h-4 ml-2" /></>
                ) : (
                  <>Завершить <Trophy className="w-4 h-4 ml-2" /></>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

// ============================================
// Practical Exercise Component
// ============================================
function PracticalExercise({ onComplete }: { onComplete: (stars: number) => void }) {
  const { files } = useFileSystemStore();
  const [completedTasks, setCompletedTasks] = useState<Set<number>>(new Set());

  const tasks = useMemo(() => getPracticalTasks(files), [files]);

  const allDone = completedTasks.size === tasks.length;

  function checkTasks() {
    const now = new Set<number>();
    tasks.forEach((task) => {
      if (task.check()) now.add(task.id);
    });
    setCompletedTasks(now);
    if (now.size === tasks.length) {
      onComplete(3);
    } else if (now.size >= 3) {
      toast.info(`Выполнено ${now.size} из ${tasks.length}. Продолжайте!`);
    } else {
      toast.info(`Выполнено ${now.size} из ${tasks.length}. Переходите к Симулятору!`);
    }
  }

  return (
    <Card className="border-2 border-gray-200">
      <CardContent className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-2">Практическое задание</h3>
          <p className="text-gray-600">
            Выполните задания в разделе <strong>«Симулятор»</strong>. Переключитесь туда, выполните все шаги, затем вернитесь сюда для проверки.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-sm text-gray-500">Выполнено:</span>
            <span className="font-bold text-emerald-600">{completedTasks.size} из {tasks.length}</span>
          </div>
          <Progress value={(completedTasks.size / tasks.length) * 100} className="h-2 mt-2" />
        </div>

        <div className="space-y-3">
          {tasks.map((task, idx) => {
            const isDone = completedTasks.has(task.id);
            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all ${
                  isDone
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  isDone ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  {isDone ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-sm font-bold">{task.id}</span>}
                </div>
                <div className="flex-1">
                  <h4 className={`font-medium ${isDone ? 'text-emerald-800' : 'text-gray-800'}`}>
                    {task.title}
                  </h4>
                  <p className={`text-sm mt-0.5 ${isDone ? 'text-emerald-600' : 'text-gray-500'}`}>
                    {task.description}
                  </p>
                </div>
                {isDone && (
                  <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Готово ✓</Badge>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>💡 Подсказка:</strong> Выполняйте задания по порядку. Используйте панель инструментов и контекстное меню (правая кнопка мыши) для создания, копирования и удаления файлов. Не забывайте проверять результат каждого шага!
          </p>
        </div>

        <div className="mt-4 flex gap-3">
          <Button
            onClick={checkTasks}
            variant="outline"
            className="bg-emerald-50 border-emerald-300 hover:bg-emerald-100"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Проверить выполнение
          </Button>
        </div>

        {allDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 p-6 rounded-xl bg-gradient-to-br from-amber-50 to-emerald-50 border-2 border-amber-300 text-center"
          >
            <Trophy className="w-12 h-12 mx-auto text-amber-500 mb-3" />
            <h3 className="text-xl font-bold text-amber-800">Все задания выполнены!</h3>
            <p className="text-amber-700 mt-1">Вы отлично справились с практическим заданием!</p>
            <Stars count={3} />
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
