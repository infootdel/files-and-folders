'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TheorySection from '@/components/TheorySection';
import FileSystemSimulator from '@/components/FileSystemSimulator';
import ExercisesSection from '@/components/ExercisesSection';
import { BookOpen, Monitor, Pencil, Sparkles } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('theory');

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-md">
              <Monitor className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800 leading-tight">
                Файлы и папки
              </h1>
              <p className="text-xs text-gray-500">Интерактивный учебник • 7 класс</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Информатика</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-white border-2 border-gray-200 p-1 h-auto rounded-xl">
            <TabsTrigger
              value="theory"
              className="flex items-center gap-2 py-3 px-3 rounded-lg text-sm data-[state=active]:bg-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <BookOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Теория</span>
              <span className="sm:hidden">📚</span>
            </TabsTrigger>
            <TabsTrigger
              value="simulator"
              className="flex items-center gap-2 py-3 px-3 rounded-lg text-sm data-[state=active]:bg-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <Monitor className="w-4 h-4" />
              <span className="hidden sm:inline">Симулятор</span>
              <span className="sm:hidden">🖥️</span>
            </TabsTrigger>
            <TabsTrigger
              value="exercises"
              className="flex items-center gap-2 py-3 px-3 rounded-lg text-sm data-[state=active]:bg-emerald-500 data-[state=active]:text-white data-[state=active]:shadow-md transition-all"
            >
              <Pencil className="w-4 h-4" />
              <span className="hidden sm:inline">Задания</span>
              <span className="sm:hidden">📝</span>
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TabsContent value="theory" className="mt-0">
                <TheorySection />
              </TabsContent>
              <TabsContent value="simulator" className="mt-0">
                <FileSystemSimulator />
              </TabsContent>
              <TabsContent value="exercises" className="mt-0">
                <ExercisesSection />
              </TabsContent>
            </motion.div>
          </AnimatePresence>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center space-y-1">
          <p className="text-sm text-gray-400">
            Интерактивный обучающий инструмент • Информатика, 7 класс
          </p>
          <p className="text-sm text-emerald-700 font-medium">
            Разработчик: Помаркова Л.В.
          </p>
          <p className="text-xs text-gray-500">
            заместитель директора по ИОП МБОУ «Школа-интернат спортивного профиля г. Челябинска»
          </p>
        </div>
      </footer>
    </div>
  );
}
