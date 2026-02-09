import React, { useState } from 'react'
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, CategoryScale, LinearScale, Filler } from 'chart.js'
import { Radar, Line } from 'react-chartjs-2'

// 注册Chart.js组件
ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  Filler
)

// 模拟训练数据
const mockTrainingData = [
  {
    id: 1,
    date: '2026-02-06',
    time: '10:30',
    duration: 25,
    paddleCount: 120,
    score: 85,
    metrics: {
      armAngle: 118,
      torsoAngle: 13,
      paddleLength: 88,
      rhythm: 0.9,
      symmetry: 0.95
    }
  },
  {
    id: 2,
    date: '2026-02-05',
    time: '16:45',
    duration: 30,
    paddleCount: 150,
    score: 82,
    metrics: {
      armAngle: 120,
      torsoAngle: 14,
      paddleLength: 86,
      rhythm: 0.85,
      symmetry: 0.92
    }
  },
  {
    id: 3,
    date: '2026-02-04',
    time: '09:15',
    duration: 20,
    paddleCount: 100,
    score: 75,
    metrics: {
      armAngle: 125,
      torsoAngle: 16,
      paddleLength: 82,
      rhythm: 0.8,
      symmetry: 0.88
    }
  },
  {
    id: 4,
    date: '2026-02-03',
    time: '15:20',
    duration: 28,
    paddleCount: 135,
    score: 80,
    metrics: {
      armAngle: 119,
      torsoAngle: 13,
      paddleLength: 87,
      rhythm: 0.87,
      symmetry: 0.91
    }
  },
  {
    id: 5,
    date: '2026-02-02',
    time: '11:00',
    duration: 22,
    paddleCount: 110,
    score: 78,
    metrics: {
      armAngle: 122,
      torsoAngle: 15,
      paddleLength: 84,
      rhythm: 0.83,
      symmetry: 0.90
    }
  }
]

// 模拟月度训练数据（用于日历视图）
const mockMonthlyData = {
  '2026-02-01': { count: 1, score: 76 },
  '2026-02-02': { count: 1, score: 78 },
  '2026-02-03': { count: 1, score: 80 },
  '2026-02-04': { count: 1, score: 75 },
  '2026-02-05': { count: 1, score: 82 },
  '2026-02-06': { count: 1, score: 85 }
}

const HistoryRecord: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>('2026-02-06')
  const [filter, setFilter] = useState({
    startDate: '2026-02-01',
    endDate: '2026-02-06',
    duration: 'all',
    minScore: 0
  })

  // 生成日历数据
  const generateCalendarDays = () => {
    const days = []
    const startDate = new Date('2026-02-01')
    const endDate = new Date('2026-02-29')
    
    // 添加上个月的末尾几天
    const firstDayOfMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1)
    const dayOfWeek = firstDayOfMonth.getDay()
    for (let i = dayOfWeek - 1; i >= 0; i--) {
      const date = new Date(startDate)
      date.setDate(date.getDate() - i - 1)
      days.push({
        date: date.toISOString().split('T')[0],
        isCurrentMonth: false,
        isToday: false,
        isSelected: false,
        trainingData: null
      })
    }
    
    // 添加当月的天数
    for (let i = 0; i < endDate.getDate(); i++) {
      const date = new Date(startDate)
      date.setDate(i + 1)
      const dateStr = date.toISOString().split('T')[0]
      const isToday = dateStr === '2026-02-06' // 模拟今天
      const isSelected = dateStr === selectedDate
      
      days.push({
        date: dateStr,
        isCurrentMonth: true,
        isToday,
        isSelected,
        trainingData: mockMonthlyData[dateStr] || null
      })
    }
    
    // 添加下个月的开始几天
    const lastDayOfMonth = new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0)
    const lastDayOfWeek = lastDayOfMonth.getDay()
    for (let i = 1; i <= 6 - lastDayOfWeek; i++) {
      const date = new Date(endDate)
      date.setDate(date.getDate() + i)
      days.push({
        date: date.toISOString().split('T')[0],
        isCurrentMonth: false,
        isToday: false,
        isSelected: false,
        trainingData: null
      })
    }
    
    return days
  }

  // 雷达图数据
  const radarData = {
    labels: ['手臂角度', '躯干倾斜', '划桨轨迹', '动作节奏', '对称性'],
    datasets: [
      {
        label: '今日',
        data: [85, 80, 90, 88, 92],
        backgroundColor: 'rgba(14, 165, 233, 0.2)',
        borderColor: 'rgba(14, 165, 233, 1)',
        pointBackgroundColor: 'rgba(14, 165, 233, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(14, 165, 233, 1)'
      },
      {
        label: '平均',
        data: [78, 75, 82, 80, 85],
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderColor: 'rgba(16, 185, 129, 1)',
        pointBackgroundColor: 'rgba(16, 185, 129, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(16, 185, 129, 1)'
      },
      {
        label: '最佳',
        data: [90, 85, 95, 92, 96],
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgba(59, 130, 246, 1)',
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(59, 130, 246, 1)'
      }
    ]
  }

  // 趋势图数据
  const trendData = {
    labels: ['2月1日', '2月2日', '2月3日', '2月4日', '2月5日', '2月6日'],
    datasets: [
      {
        label: '手臂角度',
        data: [120, 122, 119, 125, 120, 118],
        borderColor: 'rgba(14, 165, 233, 1)',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: '躯干倾斜',
        data: [14, 15, 13, 16, 14, 13],
        borderColor: 'rgba(16, 185, 129, 1)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true
      },
      {
        label: '划桨轨迹',
        data: [85, 84, 87, 82, 86, 88],
        borderColor: 'rgba(59, 130, 246, 1)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  }

  // 筛选训练数据
  const filteredTrainingData = mockTrainingData.filter(item => {
    const isDateInRange = item.date >= filter.startDate && item.date <= filter.endDate
    const isDurationMatch = filter.duration === 'all' || 
      (filter.duration === 'short' && item.duration < 20) ||
      (filter.duration === 'medium' && item.duration >= 20 && item.duration <= 30) ||
      (filter.duration === 'long' && item.duration > 30)
    const isScoreMatch = item.score >= filter.minScore
    
    return isDateInRange && isDurationMatch && isScoreMatch
  })

  // 计算统计数据
  const stats = {
    totalTraining: filteredTrainingData.length,
    totalDuration: filteredTrainingData.reduce((sum, item) => sum + item.duration, 0),
    totalPaddleCount: filteredTrainingData.reduce((sum, item) => sum + item.paddleCount, 0),
    avgScore: filteredTrainingData.length > 0 
      ? Math.round(filteredTrainingData.reduce((sum, item) => sum + item.score, 0) / filteredTrainingData.length)
      : 0
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6">训练历史记录</h2>
        
        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="text-sm text-gray-500">总训练次数</div>
            <div className="text-2xl font-bold text-primary">{stats.totalTraining}</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-sm text-gray-500">总训练时长</div>
            <div className="text-2xl font-bold text-secondary">{stats.totalDuration}分钟</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="text-sm text-gray-500">总划桨次数</div>
            <div className="text-2xl font-bold text-purple-500">{stats.totalPaddleCount}</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="text-sm text-gray-500">平均得分</div>
            <div className="text-2xl font-bold text-warning">{stats.avgScore}分</div>
          </div>
        </div>
        
        {/* 筛选器 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">开始日期</label>
            <input
              type="date"
              value={filter.startDate}
              onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">结束日期</label>
            <input
              type="date"
              value={filter.endDate}
              onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">训练时长</label>
            <select
              value={filter.duration}
              onChange={(e) => setFilter({ ...filter, duration: e.target.value })}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="all">全部</option>
              <option value="short">短 (< 20分钟)</option>
              <option value="medium">中 (20-30分钟)</option>
              <option value="long">长 (> 30分钟)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">最低得分</label>
            <input
              type="number"
              min="0"
              max="100"
              value={filter.minScore}
              onChange={(e) => setFilter({ ...filter, minScore: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border rounded-md"
            />
          </div>
        </div>
        
        {/* 日历视图 */}
        <div className="mb-8">
          <h3 className="text-lg font-medium mb-4">训练日历</h3>
          <div className="grid grid-cols-7 gap-2 text-center">
            <div className="text-sm font-medium text-gray-500 py-2">日</div>
            <div className="text-sm font-medium text-gray-500 py-2">一</div>
            <div className="text-sm font-medium text-gray-500 py-2">二</div>
            <div className="text-sm font-medium text-gray-500 py-2">三</div>
            <div className="text-sm font-medium text-gray-500 py-2">四</div>
            <div className="text-sm font-medium text-gray-500 py-2">五</div>
            <div className="text-sm font-medium text-gray-500 py-2">六</div>
            
            {/* 日期格子 */}
            {generateCalendarDays().map((day, index) => (
              <div
                key={index}
                className={`py-2 rounded-lg cursor-pointer transition-colors ${
                  day.isSelected ? 'bg-primary text-white'
                  : day.isToday ? 'bg-blue-100 text-primary'
                  : day.isCurrentMonth ? 'hover:bg-gray-100'
                  : 'text-gray-400 hover:bg-gray-50'
                }`}
                onClick={() => day.isCurrentMonth && setSelectedDate(day.date)}
              >
                <div className="text-sm">{new Date(day.date).getDate()}</div>
                {day.trainingData && (
                  <div className={`mt-1 text-xs px-1 py-0.5 rounded-full ${
                    day.trainingData.score >= 80 ? 'bg-green-100 text-green-800'
                    : day.trainingData.score >= 70 ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                  }`}>
                    {day.trainingData.score}分
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* 数据可视化 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* 雷达图 */}
          <div className="bg-white border rounded-lg p-4">
            <h3 className="text-lg font-medium mb-4">训练得分对比</h3>
            <div className="h-80">
              <Radar data={radarData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  }
                },
                scales: {
                  r: {
                    min: 0,
                    max: 100,
                    ticks: {
                      stepSize: 20
                    }
                  }
                }
              }} />
            </div>
          </div>
          
          {/* 趋势图 */}
          <div className="bg-white border rounded-lg p-4">
            <h3 className="text-lg font-medium mb-4">指标趋势变化</h3>
            <div className="h-80">
              <Line data={trendData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  tooltip: {
                    mode: 'index' as const,
                    intersect: false,
                  }
                },
                scales: {
                  y: {
                    beginAtZero: false
                  }
                }
              }} />
            </div>
          </div>
        </div>
        
        {/* 训练记录列表 */}
        <div>
          <h3 className="text-lg font-medium mb-4">最近训练记录</h3>
          <div className="space-y-4">
            {filteredTrainingData.map((training) => (
              <div key={training.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium">{training.date} {training.time}</div>
                    <div className="text-sm text-gray-500">
                      时长: {training.duration}分钟 | 划桨次数: {training.paddleCount}次
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                    training.score >= 80 ? 'bg-green-100 text-green-800'
                    : training.score >= 70 ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                  }`}>
                    {training.score}分
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
                  <div>
                    <div className="text-gray-500">手臂角度</div>
                    <div className="font-medium">{training.metrics.armAngle}°</div>
                  </div>
                  <div>
                    <div className="text-gray-500">躯干倾斜</div>
                    <div className="font-medium">{training.metrics.torsoAngle}°</div>
                  </div>
                  <div>
                    <div className="text-gray-500">划桨轨迹</div>
                    <div className="font-medium">{training.metrics.paddleLength}cm</div>
                  </div>
                  <div>
                    <div className="text-gray-500">动作节奏</div>
                    <div className="font-medium">{training.metrics.rhythm.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">对称性</div>
                    <div className="font-medium">{training.metrics.symmetry.toFixed(2)}</div>
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <button className="text-primary hover:text-primary/80 text-sm font-medium">
                    查看详情
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default HistoryRecord