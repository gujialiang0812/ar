import React, { useState } from 'react'
import RealTimeAnalysis from './components/pages/RealTimeAnalysis.tsx'
import HistoryRecord from './components/pages/HistoryRecord.tsx'
import StandardAction from './components/pages/StandardAction.tsx'

const App: React.FC = () => {
  const [activePage, setActivePage] = useState<'real-time' | 'history' | 'standard'>('real-time')

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 导航栏 */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <svg className="h-8 w-8 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                </svg>
                <span className="ml-2 text-xl font-bold text-gray-800">龙舟动作智能教练</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActivePage('real-time')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activePage === 'real-time'
                    ? 'text-white bg-primary hover:bg-primary/90'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                实时分析
              </button>
              <button
                onClick={() => setActivePage('history')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activePage === 'history'
                    ? 'text-white bg-primary hover:bg-primary/90'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                历史记录
              </button>
              <button
                onClick={() => setActivePage('standard')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  activePage === 'standard'
                    ? 'text-white bg-primary hover:bg-primary/90'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                标准动作
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activePage === 'real-time' && <RealTimeAnalysis />}
        {activePage === 'history' && <HistoryRecord />}
        {activePage === 'standard' && <StandardAction />}
      </main>

      {/* 页脚 */}
      <footer className="bg-white border-t border-gray-200 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              © 2026 龙舟动作智能教练系统
            </div>
            <div className="flex space-x-4">
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900">使用帮助</a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900">关于我们</a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900">联系支持</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App