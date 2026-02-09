import React, { useState, useRef, useEffect } from 'react'
import { io, Socket } from 'socket.io-client'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js'
import { Line } from 'react-chartjs-2'

// 注册Chart.js组件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const RealTimeAnalysis: React.FC = () => {
  // 视频处理状态
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([])
  const [selectedCamera, setSelectedCamera] = useState<string>('')
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false)
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false)
  const [currentPhase, setCurrentPhase] = useState<'entry' | 'pull' | 'exit'>('entry')
  const [paddleCount, setPaddleCount] = useState<number>(1)

  // 视频和Canvas引用
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // WebSocket状态
  const socketRef = useRef<Socket | null>(null)
  const [socketConnected, setSocketConnected] = useState<boolean>(false)

  // 分析数据
  const [metrics, setMetrics] = useState({
    armAngle: 120,
    torsoAngle: 15,
    paddleLength: 85,
    rhythm: 0.8,
    symmetry: 0.9
  })

  const [standardMetrics] = useState({
    armAngle: 115,
    torsoAngle: 12,
    paddleLength: 90,
    rhythm: 1.0,
    symmetry: 1.0
  })

  // 波形图数据
  const [waveformData, setWaveformData] = useState({
    labels: Array.from({ length: 50 }, (_, i) => i.toString()),
    datasets: [
      {
        label: '手腕Y轴位置',
        data: Array.from({ length: 50 }, () => Math.random() * 100),
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14, 165, 233, 0.2)',
        tension: 0.4,
        fill: true
      }
    ]
  })

  // 阶段时间占比
  const [phaseDistribution] = useState({
    entry: 30,
    pull: 50,
    exit: 20
  })

  // 获取摄像头列表
  const getCameras = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = devices.filter(device => device.kind === 'videoinput')
      setCameras(videoDevices)
      if (videoDevices.length > 0) {
        setSelectedCamera(videoDevices[0].deviceId)
      }
    } catch (error) {
      console.error('Error getting cameras:', error)
    }
  }

  // 启动摄像头
  const startCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: selectedCamera ? { exact: selectedCamera } : undefined,
          width: 1280,
          height: 720
        }
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play().catch(error => console.error('Error playing video:', error))
      }

      streamRef.current = stream
      setVideoPlaying(true)
    } catch (error) {
      console.error('Error starting camera:', error)
    }
  }

  // 停止摄像头
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setVideoPlaying(false)
    setIsAnalyzing(false)
  }

  // 开始分析
  const startAnalysis = () => {
    setIsAnalyzing(true)
    setPaddleCount(1)
    // 模拟分析过程
    simulateAnalysis()
  }

  // 停止分析
  const stopAnalysis = () => {
    setIsAnalyzing(false)
  }

  // 模拟分析过程（实际项目中通过WebSocket与后端通信）
  const simulateAnalysis = () => {
    if (!isAnalyzing) return

    // 模拟WebSocket数据
    setTimeout(() => {
      // 更新指标
      setMetrics(prev => ({
        armAngle: Math.max(90, Math.min(150, prev.armAngle + (Math.random() - 0.5) * 10)),
        torsoAngle: Math.max(5, Math.min(30, prev.torsoAngle + (Math.random() - 0.5) * 5)),
        paddleLength: Math.max(60, Math.min(120, prev.paddleLength + (Math.random() - 0.5) * 10)),
        rhythm: Math.max(0.5, Math.min(1.5, prev.rhythm + (Math.random() - 0.5) * 0.2)),
        symmetry: Math.max(0.5, Math.min(1.0, prev.symmetry + (Math.random() - 0.5) * 0.1))
      })
      
      // 更新动作阶段
      const phases: Array<'entry' | 'pull' | 'exit'> = ['entry', 'pull', 'exit']
      const currentIndex = phases.indexOf(currentPhase)
      const nextPhase = phases[(currentIndex + 1) % phases.length]
      setCurrentPhase(nextPhase)

      // 更新波形图数据
      setWaveformData(prev => ({
        ...prev,
        datasets: [{
          ...prev.datasets[0],
          data: [...prev.datasets[0].data.slice(1), Math.random() * 100]
        }]
      }))

      // 模拟划桨次数增加
      if (nextPhase === 'entry') {
        setPaddleCount(prev => prev + 1)
      }

      // 继续模拟
      simulateAnalysis()
    }, 100)
  }

  // 绘制骨架
  const drawSkeleton = () => {
    const canvas = canvasRef.current
    const video = videoRef.current
    
    if (!canvas || !video) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 设置Canvas尺寸
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    // 清除Canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // 模拟绘制骨架关键点
    const keyPoints = [
      { x: canvas.width / 2, y: canvas.height * 0.2 }, // 头部
      { x: canvas.width / 2, y: canvas.height * 0.4 }, // 肩部
      { x: canvas.width * 0.3, y: canvas.height * 0.6 }, // 左肘
      { x: canvas.width * 0.2, y: canvas.height * 0.8 }, // 左手
      { x: canvas.width * 0.7, y: canvas.height * 0.6 }, // 右肘
      { x: canvas.width * 0.8, y: canvas.height * 0.8 }, // 右手
      { x: canvas.width / 2, y: canvas.height * 0.6 }, // 臀部
      { x: canvas.width * 0.4, y: canvas.height * 0.9 }, // 左膝
      { x: canvas.width * 0.6, y: canvas.height * 0.9 } // 右膝
    ]

    // 绘制连线
    const connections = [
      [0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6], [6, 7], [6, 8]
    ]

    ctx.strokeStyle = '#0ea5e9'
    ctx.lineWidth = 2

    connections.forEach(([start, end]) => {
      ctx.beginPath()
      ctx.moveTo(keyPoints[start].x, keyPoints[start].y)
      ctx.lineTo(keyPoints[end].x, keyPoints[end].y)
      ctx.stroke()
    })

    // 绘制关键点
    keyPoints.forEach(point => {
      ctx.fillStyle = '#10b981'
      ctx.beginPath()
      ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI)
      ctx.fill()
    })

    // 标注关键角度
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = '#000000'
    ctx.font = '14px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // 手臂角度
    ctx.fillText(`${metrics.armAngle}°`, canvas.width * 0.3, canvas.height * 0.6)
    ctx.strokeText(`${metrics.armAngle}°`, canvas.width * 0.3, canvas.height * 0.6)

    // 躯干角度
    ctx.fillText(`${metrics.torsoAngle}°`, canvas.width / 2, canvas.height * 0.5)
    ctx.strokeText(`${metrics.torsoAngle}°`, canvas.width / 2, canvas.height * 0.5)

    // 继续绘制
    if (videoPlaying) {
      requestAnimationFrame(drawSkeleton)
    }
  }

  // 初始化
  useEffect(() => {
    // 获取摄像头列表
    getCameras()

    // 初始化WebSocket连接（实际项目中使用真实的后端地址）
    // socketRef.current = io('ws://localhost:8000')
    // socketRef.current.on('connect', () => {
    //   setSocketConnected(true)
    // })
    // socketRef.current.on('disconnect', () => {
    //   setSocketConnected(false)
    // })
    // socketRef.current.on('analysis_result', (data) => {
    //   setMetrics(data.metrics)
    //   setCurrentPhase(data.phase)
    //   setWaveformData(data.waveform)
    // })

    // 模拟WebSocket连接
    setSocketConnected(true)

    // 清理函数
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  // 视频播放时绘制骨架
  useEffect(() => {
    if (videoPlaying) {
      drawSkeleton()
    }
  }, [videoPlaying, metrics])

  // 计算指标状态
  const getMetricStatus = (value: number, standard: number): 'good' | 'warning' | 'bad' => {
    const difference = Math.abs(value - standard) / standard
    if (difference < 0.05) return 'good'
    if (difference < 0.15) return 'warning'
    return 'bad'
  }

  // 计算指标颜色
  const getMetricColor = (status: 'good' | 'warning' | 'bad') => {
    switch (status) {
      case 'good': return 'text-green-500'
      case 'warning': return 'text-yellow-500'
      case 'bad': return 'text-red-500'
    }
  }

  // 计算指标趋势
  const getMetricTrend = (value: number, standard: number) => {
    if (value > standard) return '↗'
    if (value < standard) return '↘'
    return '→'
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        {/* 左侧视频区域 */}
        <div className="lg:col-span-7 bg-white rounded-lg shadow-md overflow-hidden">
          <div className="relative aspect-video bg-gray-900">
            {/* 视频元素 */}
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover"
              autoPlay
              muted
              playsInline
            />
            {/* Canvas叠加层 */}
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
            {/* 动作阶段标注 */}
            <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-sm font-medium ${
              currentPhase === 'entry' ? 'bg-green-500 text-white'
              : currentPhase === 'pull' ? 'bg-blue-500 text-white'
              : 'bg-yellow-500 text-white'
            }`}>
              {currentPhase === 'entry' ? '入浆' : currentPhase === 'pull' ? '划水' : '出浆'}
            </div>
          </div>
          {/* 视频控制栏 */}
          <div className="p-4 border-t border-gray-200 flex justify-between items-center">
            <div className="flex space-x-4">
              {/* 摄像头选择 */}
              {cameras.length > 0 && (
                <select
                  value={selectedCamera}
                  onChange={(e) => setSelectedCamera(e.target.value)}
                  className="px-3 py-1 border rounded-md text-sm"
                >
                  {cameras.map(camera => (
                    <option key={camera.deviceId} value={camera.deviceId}>
                      {camera.label || `摄像头 ${cameras.indexOf(camera) + 1}`}
                    </option>
                  ))}
                </select>
              )}
              {/* 控制按钮 */}
              <button
                onClick={videoPlaying ? stopCamera : startCamera}
                className="px-3 py-1 bg-gray-100 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                {videoPlaying ? '停止' : '开始'}
              </button>
              <button
                onClick={isAnalyzing ? stopAnalysis : startAnalysis}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                  isAnalyzing ? 'bg-red-100 text-red-600 hover:bg-red-200' : 'bg-primary text-white hover:bg-primary/90'
                }`}
              >
                {isAnalyzing ? '停止分析' : '开始分析'}
              </button>
            </div>
            <div className="text-sm text-gray-500">
              帧率: 30fps | 延迟: < 100ms
            </div>
          </div>
        </div>

        {/* 右侧控制面板 */}
        <div className="lg:col-span-3 space-y-6">
          {/* 控制按钮 */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <div className="flex space-x-3">
              <button className="flex-1 bg-primary hover:bg-primary/90 text-white font-medium py-2 px-4 rounded-md transition-colors">
                开始分析
              </button>
              <button className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-md transition-colors">
                停止分析
              </button>
            </div>
            <div className="mt-4 text-center text-sm text-gray-500">
              当前状态: <span className="font-medium text-primary">{isAnalyzing ? '分析中' : '准备就绪'}</span>
            </div>
            <div className="mt-2 text-center text-sm">
              正在分析第 <span className="font-medium text-primary">{paddleCount}</span> 次划桨
            </div>
          </div>

          {/* 实时指标仪表盘 */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-lg font-medium mb-4">实时指标</h3>
            <div className="space-y-4">
              {/* 手臂角度 */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">手臂角度</span>
                  <span className="text-sm font-bold">
                    {metrics.armAngle}° <span className="text-gray-500">(标准: {standardMetrics.armAngle}°)</span> 
                    <span className={getMetricColor(getMetricStatus(metrics.armAngle, standardMetrics.armAngle))}>
                      {getMetricTrend(metrics.armAngle, standardMetrics.armAngle)}{Math.abs(metrics.armAngle - standardMetrics.armAngle)}°
                    </span>
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      getMetricStatus(metrics.armAngle, standardMetrics.armAngle) === 'good' ? 'bg-green-500'
                      : getMetricStatus(metrics.armAngle, standardMetrics.armAngle) === 'warning' ? 'bg-yellow-500'
                      : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (metrics.armAngle / 150) * 100)}%` }}
                  ></div>
                </div>
              </div>
              
              {/* 躯干倾斜 */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">躯干倾斜</span>
                  <span className="text-sm font-bold">
                    {metrics.torsoAngle}° <span className="text-gray-500">(标准: {standardMetrics.torsoAngle}°)</span> 
                    <span className={getMetricColor(getMetricStatus(metrics.torsoAngle, standardMetrics.torsoAngle))}>
                      {getMetricTrend(metrics.torsoAngle, standardMetrics.torsoAngle)}{Math.abs(metrics.torsoAngle - standardMetrics.torsoAngle)}°
                    </span>
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      getMetricStatus(metrics.torsoAngle, standardMetrics.torsoAngle) === 'good' ? 'bg-green-500'
                      : getMetricStatus(metrics.torsoAngle, standardMetrics.torsoAngle) === 'warning' ? 'bg-yellow-500'
                      : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (metrics.torsoAngle / 30) * 100)}%` }}
                  ></div>
                </div>
              </div>
              
              {/* 划桨轨迹 */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-gray-700">划桨轨迹</span>
                  <span className="text-sm font-bold">
                    {metrics.paddleLength}cm <span className="text-gray-500">(标准: {standardMetrics.paddleLength}cm)</span> 
                    <span className={getMetricColor(getMetricStatus(metrics.paddleLength, standardMetrics.paddleLength))}>
                      {getMetricTrend(metrics.paddleLength, standardMetrics.paddleLength)}{Math.abs(metrics.paddleLength - standardMetrics.paddleLength)}cm
                    </span>
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      getMetricStatus(metrics.paddleLength, standardMetrics.paddleLength) === 'good' ? 'bg-green-500'
                      : getMetricStatus(metrics.paddleLength, standardMetrics.paddleLength) === 'warning' ? 'bg-yellow-500'
                      : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (metrics.paddleLength / 120) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* 阶段时间占比 */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <h3 className="text-lg font-medium mb-4">阶段时间占比</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-green-600">入浆</span>
                  <span className="text-sm font-medium">{phaseDistribution.entry}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-green-500 h-3 rounded-full" style={{ width: `${phaseDistribution.entry}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-blue-600">划水</span>
                  <span className="text-sm font-medium">{phaseDistribution.pull}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-blue-500 h-3 rounded-full" style={{ width: `${phaseDistribution.pull}%` }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium text-yellow-600">出浆</span>
                  <span className="text-sm font-medium">{phaseDistribution.exit}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-yellow-500 h-3 rounded-full" style={{ width: `${phaseDistribution.exit}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 底部波形图 */}
      <div className="mt-6 bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-medium mb-4">动作波形图</h3>
        <div className="h-64">
          <Line data={waveformData} options={{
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
                min: 0,
                max: 100,
                title: {
                  display: true,
                  text: '位置值'
                }
              },
              x: {
                title: {
                  display: true,
                  text: '时间点'
                }
              }
            }
          }} />
        </div>
        <div className="mt-2 text-sm text-gray-500 text-center">
          手腕Y轴位置随时间变化（波峰：入浆/出浆，波谷：划水）
        </div>
      </div>
    </div>
  )
}

export default RealTimeAnalysis