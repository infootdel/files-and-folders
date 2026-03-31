'use client';

import { useState } from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import {
  FileText, Image, Music, Video, Folder, File, Archive,
  Code, FileSpreadsheet, Presentation, Copy, Scissors, Trash2,
  FolderPlus, FilePlus, PenLine, ChevronRight
} from 'lucide-react';

const fileTypes = [
  { ext: '.docx', type: 'Документ Word', icon: FileText, color: 'bg-blue-100 text-blue-700', category: 'Текстовые документы' },
  { ext: '.txt', type: 'Текстовый файл', icon: FileText, color: 'bg-gray-100 text-gray-700', category: 'Текстовые документы' },
  { ext: '.pdf', type: 'PDF-документ', icon: FileText, color: 'bg-red-100 text-red-700', category: 'Текстовые документы' },
  { ext: '.xlsx', type: 'Таблица Excel', icon: FileSpreadsheet, color: 'bg-green-100 text-green-700', category: 'Таблицы' },
  { ext: '.pptx', type: 'Презентация PowerPoint', icon: Presentation, color: 'bg-orange-100 text-orange-700', category: 'Презентации' },
  { ext: '.jpg', type: 'Изображение JPEG', icon: Image, color: 'bg-purple-100 text-purple-700', category: 'Изображения' },
  { ext: '.png', type: 'Изображение PNG', icon: Image, color: 'bg-pink-100 text-pink-700', category: 'Изображения' },
  { ext: '.gif', type: 'Анимация GIF', icon: Image, color: 'bg-yellow-100 text-yellow-700', category: 'Изображения' },
  { ext: '.mp3', type: 'Аудиофайл MP3', icon: Music, color: 'bg-cyan-100 text-cyan-700', category: 'Аудио' },
  { ext: '.wav', type: 'Аудиофайл WAV', icon: Music, color: 'bg-teal-100 text-teal-700', category: 'Аудио' },
  { ext: '.mp4', type: 'Видеофайл MP4', icon: Video, color: 'bg-rose-100 text-rose-700', category: 'Видео' },
  { ext: '.avi', type: 'Видеофайл AVI', icon: Video, color: 'bg-violet-100 text-violet-700', category: 'Видео' },
  { ext: '.zip', type: 'Архив ZIP', icon: Archive, color: 'bg-amber-100 text-amber-700', category: 'Архивы' },
  { ext: '.rar', type: 'Архив RAR', icon: Archive, color: 'bg-lime-100 text-lime-700', category: 'Архивы' },
  { ext: '.py', type: 'Программа Python', icon: Code, color: 'bg-sky-100 text-sky-700', category: 'Программы' },
  { ext: '.exe', type: 'Исполняемый файл', icon: File, color: 'bg-slate-100 text-slate-700', category: 'Программы' },
];

const operations = [
  {
    title: 'Создание',
    icon: FilePlus,
    color: 'from-emerald-500 to-emerald-600',
    description: 'Создание нового файла или папки. Для этого нужно открыть нужную папку, нажать правой кнопкой мыши на свободное место и выбрать «Создать» → «Папку» или «Текстовый документ». Можно также использовать комбинацию клавиш Ctrl+Shift+N для создания новой папки.',
    example: 'Пример: Вы находитесь в папке «Документы» и создаёте новый файл «дневник.txt»',
  },
  {
    title: 'Копирование',
    icon: Copy,
    color: 'from-blue-500 to-blue-600',
    description: 'Создание точной копии файла или папки в другом месте. При копировании оригинал остаётся на месте, а в целевой папке появляется его дубликат. Используйте Ctrl+C для копирования и Ctrl+V для вставки. Можно также перетащить файл с зажатой клавишей Ctrl.',
    example: 'Пример: Вы копируете файл «фото.jpg» из папки «Лето» в папку «Архив». В обеих папках теперь есть этот файл.',
  },
  {
    title: 'Перемещение',
    icon: Scissors,
    color: 'from-amber-500 to-amber-600',
    description: 'Перенос файла или папки из одного места в другое. При перемещении файл исчезает из исходной папки и появляется в целевой. Используйте Ctrl+X для вырезания и Ctrl+V для вставки. Или просто перетащите файл мышкой в нужную папку.',
    example: 'Пример: Вы перемещаете файл «отчёт.docx» из «Загрузки» в «Документы». В «Загрузки» файла больше нет.',
  },
  {
    title: 'Переименование',
    icon: PenLine,
    color: 'from-violet-500 to-violet-600',
    description: 'Изменение имени файла или папки. Для переименования нажмите на файл правой кнопкой мыши и выберите «Переименовать», или нажмите клавишу F2. Имя файла состоит из двух частей: собственного имени и расширения. Не удаляйте расширение — компьютер использует его для определения типа файла!',
    example: 'Пример: Вы переименовываете «Новый документ.txt» в «дневник.txt». Расширение .txt остаётся без изменений.',
  },
  {
    title: 'Удаление',
    icon: Trash2,
    color: 'from-red-500 to-red-600',
    description: 'Удаление файла или папки. При удалении файл перемещается в «Корзину», откуда его можно восстановить. Чтобы удалить файл окончательно, нужно очистить «Корзину». Используйте клавишу Delete для удаления в «Корзину» и Shift+Delete для безвозвратного удаления.',
    example: 'Пример: Вы удаляете старый файл «черновик.txt». Он попадает в «Корзину». Если передумаете — восстановите его оттуда.',
  },
];

const categories = [
  {
    name: 'Текстовые документы',
    icon: FileText,
    color: 'border-blue-300 bg-blue-50',
    types: fileTypes.filter((f) => f.category === 'Текстовые документы'),
  },
  {
    name: 'Таблицы',
    icon: FileSpreadsheet,
    color: 'border-green-300 bg-green-50',
    types: fileTypes.filter((f) => f.category === 'Таблицы'),
  },
  {
    name: 'Изображения',
    icon: Image,
    color: 'border-purple-300 bg-purple-50',
    types: fileTypes.filter((f) => f.category === 'Изображения'),
  },
  {
    name: 'Аудио',
    icon: Music,
    color: 'border-cyan-300 bg-cyan-50',
    types: fileTypes.filter((f) => f.category === 'Аудио'),
  },
  {
    name: 'Видео',
    icon: Video,
    color: 'border-rose-300 bg-rose-50',
    types: fileTypes.filter((f) => f.category === 'Видео'),
  },
  {
    name: 'Архивы',
    icon: Archive,
    color: 'border-amber-300 bg-amber-50',
    types: fileTypes.filter((f) => f.category === 'Архивы'),
  },
  {
    name: 'Программы',
    icon: Code,
    color: 'border-slate-300 bg-slate-50',
    types: fileTypes.filter((f) => f.category === 'Программы'),
  },
];

export default function TheorySection() {
  const [activeFile, setActiveFile] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* Intro Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-white overflow-hidden">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 text-4xl">📂</div>
              <div>
                <h2 className="text-xl font-bold text-emerald-800 mb-2">
                  Файлы и папки — основа работы с компьютером
                </h2>
                <p className="text-emerald-700 leading-relaxed">
                  Каждый раз, когда вы сохраняете фотографию, пишете текст или скачиваете музыку — вы работаете с файлами.
                  Папки помогают организовать файлы, как книги на полках в библиотеке. Понимание файлов и папок — это первый шаг к уверенной работе с компьютером!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Main Accordion */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Accordion type="single" collapsible className="space-y-3">
          {/* Section 1: What are files and folders */}
          <AccordionItem value="basics" className="border-2 border-emerald-100 rounded-xl overflow-hidden data-[state=open]:border-emerald-300 transition-colors">
            <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-emerald-50/50 transition-colors">
              <div className="flex items-center gap-3 text-lg">
                <span className="text-2xl">📁</span>
                <span className="font-bold text-emerald-800">Что такое файл и папка?</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-2 border-blue-200 bg-blue-50/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-blue-800 text-lg">
                        <FileText className="w-6 h-6" />
                        Файл
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-blue-700">
                      <p className="mb-3 leading-relaxed">
                        <strong>Файл</strong> — это поименованная область данных на носителе информации. 
                        Представьте себе файл как <strong>документ</strong> или <strong>картинку</strong>, 
                        которая хранится в компьютере. Каждый файл имеет имя, по которому его можно найти.
                      </p>
                      <p className="leading-relaxed">
                        Примеры файлов: фотография с праздника, текст сочинения, любимая песня, 
                        компьютерная игра — всё это файлы! Каждый файл хранит определённую информацию 
                        и имеет уникальное имя.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="border-2 border-amber-200 bg-amber-50/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-amber-800 text-lg">
                        <Folder className="w-6 h-6" />
                        Папка (каталог)
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-amber-700">
                      <p className="mb-3 leading-relaxed">
                        <strong>Папка</strong> (или каталог) — это контейнер, в котором хранятся файлы 
                        и другие папки. Представьте папку как <strong>коробку</strong> или <strong>папку-скоросшиватель</strong>, 
                        в которой можно хранить документы.
                      </p>
                      <p className="leading-relaxed">
                        Папки помогают навести порядок: в одной папке хранятся фотографии, 
                        в другой — музыка, в третьей — домашние задания. Папки могут содержать 
                        другие папки, создавая структуру — как дерево с ветками!
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-emerald-50 border-emerald-200">
                  <CardContent className="p-4">
                    <p className="text-emerald-800 font-medium mb-2">💡 Как это выглядит на компьютере:</p>
                    <div className="bg-white rounded-lg p-4 font-mono text-sm border">
                      <div className="flex items-center gap-2 text-amber-600">
                        <Folder className="w-4 h-4" />
                        <span className="font-bold">Мой компьютер</span>
                      </div>
                      <div className="ml-6 mt-1 flex items-center gap-2 text-amber-600">
                        <Folder className="w-4 h-4" />
                        <span>📂 Документы</span>
                      </div>
                      <div className="ml-12 mt-1 flex items-center gap-2 text-blue-600">
                        <FileText className="w-4 h-4" />
                        <span>📄 отчёт.docx</span>
                      </div>
                      <div className="ml-12 mt-1 flex items-center gap-2 text-blue-600">
                        <FileText className="w-4 h-4" />
                        <span>📄 дневник.txt</span>
                      </div>
                      <div className="ml-6 mt-1 flex items-center gap-2 text-amber-600">
                        <Folder className="w-4 h-4" />
                        <span>📂 Фотографии</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 2: File name and extension */}
          <AccordionItem value="filename" className="border-2 border-emerald-100 rounded-xl overflow-hidden data-[state=open]:border-emerald-300 transition-colors">
            <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-emerald-50/50 transition-colors">
              <div className="flex items-center gap-3 text-lg">
                <span className="text-2xl">📝</span>
                <span className="font-bold text-emerald-800">Имя файла и расширение</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-4">
                <p className="text-gray-700 leading-relaxed text-lg">
                  Полное имя файла состоит из <strong>двух частей</strong>, разделённых точкой:
                </p>

                <Card className="border-2 border-violet-200 bg-violet-50/50">
                  <CardContent className="p-6 text-center">
                    <div className="flex items-center justify-center gap-2 text-3xl font-mono mb-4">
                      <span className="bg-emerald-200 px-4 py-2 rounded-lg text-emerald-900">отчёт</span>
                      <span className="text-4xl text-gray-400">.</span>
                      <span className="bg-amber-200 px-4 py-2 rounded-lg text-amber-900">docx</span>
                    </div>
                    <div className="flex justify-center gap-8 text-sm">
                      <div>
                        <Badge className="bg-emerald-200 text-emerald-800 hover:bg-emerald-200">Имя файла</Badge>
                        <p className="text-gray-600 mt-1">Задаётся пользователем</p>
                      </div>
                      <div>
                        <Badge className="bg-amber-200 text-amber-800 hover:bg-amber-200">Расширение</Badge>
                        <p className="text-gray-600 mt-1">Определяет тип файла</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-emerald-200">
                    <CardContent className="p-4">
                      <h4 className="font-bold text-emerald-800 mb-2">🏷️ Имя файла</h4>
                      <p className="text-gray-700 leading-relaxed">
                        Имя файла — это то, как вы называете файл. Вы можете выбрать любое имя, 
                        но лучше давать осмысленные названия, чтобы потом легко найти нужный файл. 
                        Например, «отчёт_по_биологии» гораздо лучше, чем « документ 1».
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="border-amber-200">
                    <CardContent className="p-4">
                      <h4 className="font-bold text-amber-800 mb-2">📎 Расширение</h4>
                      <p className="text-gray-700 leading-relaxed">
                        Расширение — это короткая последовательность букв (обычно 3-4) после точки. 
                        Оно показывает, <strong>какой тип информации</strong> хранится в файле и 
                        какой программой его нужно открывать. Например, .docx — файл Word, 
                        .jpg — картинка.
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-rose-50 border-rose-200">
                  <CardContent className="p-4">
                    <p className="text-rose-800 font-medium">⚠️ Важно!</p>
                    <p className="text-rose-700 leading-relaxed">
                      Никогда не меняйте расширение файла вручную! Если вы переименуете «фото.jpg» в «фото.docx», 
                      файл не станет документом Word — он просто перестанет нормально открываться. Компьютер использует 
                      расширение, чтобы понять, как работать с файлом.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 3: File types */}
          <AccordionItem value="types" className="border-2 border-emerald-100 rounded-xl overflow-hidden data-[state=open]:border-emerald-300 transition-colors">
            <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-emerald-50/50 transition-colors">
              <div className="flex items-center gap-3 text-lg">
                <span className="text-2xl">🗂️</span>
                <span className="font-bold text-emerald-800">Типы файлов</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-4">
                <p className="text-gray-700 leading-relaxed text-lg">
                  Существуют десятки типов файлов. Вот самые распространённые, с которыми вы столкнётесь:
                </p>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {categories.map((cat) => (
                    <Card key={cat.name} className={`border-2 ${cat.color} transition-all hover:shadow-md`}>
                      <CardHeader className="pb-2 pt-4 px-4">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <cat.icon className="w-5 h-5" />
                          {cat.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="px-4 pb-4">
                        <div className="space-y-1">
                          {cat.types.map((ft) => (
                            <div
                              key={ft.ext}
                              className="flex items-center gap-2 text-sm cursor-pointer p-1.5 rounded-lg hover:bg-white/70 transition-colors"
                              onClick={() => setActiveFile(activeFile === ft.ext ? null : ft.ext)}
                            >
                              <Badge variant="outline" className="font-mono text-xs">{ft.ext}</Badge>
                              <span className="text-gray-600">{ft.type}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 4: Operations */}
          <AccordionItem value="operations" className="border-2 border-emerald-100 rounded-xl overflow-hidden data-[state=open]:border-emerald-300 transition-colors">
            <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-emerald-50/50 transition-colors">
              <div className="flex items-center gap-3 text-lg">
                <span className="text-2xl">⚙️</span>
                <span className="font-bold text-emerald-800">Операции с файлами</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-4">
                <p className="text-gray-700 leading-relaxed text-lg">
                  С файлами и папками можно выполнять различные операции. Вот пять основных:
                </p>

                <div className="grid gap-4">
                  {operations.map((op, idx) => (
                    <motion.div
                      key={op.title}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <Card className="overflow-hidden">
                        <div className={`h-2 bg-gradient-to-r ${op.color}`} />
                        <CardContent className="p-5">
                          <div className="flex items-start gap-4">
                            <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${op.color} flex items-center justify-center text-white shadow-md`}>
                              <op.icon className="w-6 h-6" />
                            </div>
                            <div className="flex-1">
                              <h4 className="text-lg font-bold mb-2">{idx + 1}. {op.title}</h4>
                              <p className="text-gray-700 leading-relaxed mb-3">{op.description}</p>
                              <div className="bg-gray-50 rounded-lg p-3 border">
                                <p className="text-sm text-gray-600">
                                  <ChevronRight className="w-4 h-4 inline mr-1" />
                                  {op.example}
                                </p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Section 5: Full path */}
          <AccordionItem value="path" className="border-2 border-emerald-100 rounded-xl overflow-hidden data-[state=open]:border-emerald-300 transition-colors">
            <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-emerald-50/50 transition-colors">
              <div className="flex items-center gap-3 text-lg">
                <span className="text-2xl">🗺️</span>
                <span className="font-bold text-emerald-800">Полный путь к файлу</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6">
              <div className="space-y-4">
                <p className="text-gray-700 leading-relaxed text-lg">
                  <strong>Полный путь к файлу</strong> — это «адрес» файла в компьютере. 
                  Он показывает, в каких папках лежит файл, начиная от корневого каталога (диска).
                </p>

                <Card className="border-2 border-indigo-200 bg-indigo-50/50">
                  <CardContent className="p-5">
                    <h4 className="font-bold text-indigo-800 mb-3">Пример полного пути:</h4>
                    <div className="bg-white rounded-lg p-4 font-mono text-sm border-2 border-indigo-200 break-all">
                      <span className="text-indigo-600 font-bold">C:\</span>
                      <span className="text-amber-600">Пользователи\</span>
                      <span className="text-amber-600">Ученик\</span>
                      <span className="text-amber-600">Документы\</span>
                      <span className="text-blue-600">отчёт.docx</span>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-gray-600">
                      <p><strong className="text-indigo-600">C:\</strong> — имя диска (корневой каталог)</p>
                      <p><strong className="text-amber-600">Пользователи\Ученик\Документы\</strong> — путь через папки</p>
                      <p><strong className="text-blue-600">отчёт.docx</strong> — имя файла с расширением</p>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-emerald-200 bg-emerald-50/50">
                    <CardContent className="p-4">
                      <h4 className="font-bold text-emerald-800 mb-2">🏠 Аналогия с адресом дома</h4>
                      <p className="text-gray-700 leading-relaxed">
                        Полный путь к файлу похож на почтовый адрес: страна → город → улица → дом → квартира. 
                        Так же и путь к файлу: диск → папка → подпапка → файл. 
                        По этому «адресу» компьютер точно знает, где находится файл.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="border-amber-200 bg-amber-50/50">
                    <CardContent className="p-4">
                      <h4 className="font-bold text-amber-800 mb-2">💡 Разделители пути</h4>
                      <p className="text-gray-700 leading-relaxed">
                        В Windows путь разделяется обратной косой чертой <code className="bg-white px-1 rounded">\</code>, 
                        а в Linux и macOS — прямой <code className="bg-white px-1 rounded">/</code>. 
                        Расширение файла записывается латиницей через точку: .txt, .docx, .jpg.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </motion.div>
    </div>
  );
}
