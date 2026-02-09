import React, { useState, useRef } from 'react'

// 模拟标准动作数据
const standardActions = [
  {
    id: 1,
    title: '专业级标准动作',
    description: '适合高水平运动员参考',
    videoUrl: 'https://example.com/professional.mp4',
    duration: '02:30',
    difficulty: 'professional',
    metrics: {
      armAngle: 115,
      torsoAngle: 12,
      paddleLength: 90,
      rhythm: 1.0,
      symmetry: 1.0
    }
  },
  {
    id: 2,
    title: '入门级标准动作',
    description: '适合新手运动员参考',
    videoUrl: 'https://example.com/beginner.mp4',
    duration: '01:45',
    difficulty: 'beginner',
    metrics: {
      armAngle: 120,
      torsoAngle: 15,
      paddleLength: 85,
      rhythm: 0.9,
      symmetry: 0.95
    }
  }
]

const StandardAction: React.FC = () => {
  const [selectedAction, setSelectedAction] = useState<number | null>(null)
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)
  const [standardMetrics, setStandardMetrics] = useState({
    armAngle: 115,
    torsoAngle: 12,
    paddleLength: 90,
    rhythm: 1.0,
    symmetry: 1.0
  })
  const [thresholds, setThresholds] = useState({
    armAngle: 5,
    torsoAngle: 3,
    paddleLength: 5,
    rhythm: 0.1,
    symmetry: 0.05
  })
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [currentTime, setCurrentTime] = useState<number>(0)
  const [duration, setDuration] = useState<number>(0)

  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 处理视频上传
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setUploadedVideo(file)
      // 创建视频预览
      const reader = new FileReader()
      reader.onload = (event) => {
        setVideoPreview(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // 处理视频播放/暂停
  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  // 处理视频时间更新
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }

  // 处理视频加载完成
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }

  // 处理进度条点击
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect()
      const pos = (e.clientX - rect.left) / rect.width
      const newTime = pos * duration
      videoRef.current.currentTime = newTime
      setCurrentTime(newTime)
    }
  }

  // 处理标准值调整
  const handleMetricChange = (metric: keyof typeof standardMetrics, value: number) => {
    setStandardMetrics(prev => ({
      ...prev,
      [metric]: value
    }))
  }

  // 处理阈值调整
  const handleThresholdChange = (metric: keyof typeof thresholds, value: number) => {
    setThresholds(prev => ({
      ...prev,
      [metric]: value
    }))
  }

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-6">标准动作库</h2>
        
        {/* 标准动作视频展示 */}
        <div className="mb-8">
          <h3 className="text-lg font-medium mb-4">标准动作视频</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {standardActions.map((action) => (
              <div
                key={action.id}
                className={`border rounded-lg overflow-hidden hover:shadow-md transition-shadow cursor-pointer ${
                  selectedAction === action.id ? 'border-primary ring-2 ring-primary/20' : ''
                }`}
                onClick={() => setSelectedAction(action.id)}
              >
                <div className="aspect-video bg-gray-900 relative">
                  <img 
                    src={`https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${action.difficulty === 'professional' ? 'professional%20dragon%20boat%20athlete%20demonstrating%20perfect%20paddling%20technique' : 'beginner%20dragon%20boat%20athlete%20learning%20basic%20paddling%20technique'}&image_size=landscape_16_9`} 
                    alt={action.title} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                    {action.duration}
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-medium">{action.title}</h4>
                  <p className="text-sm text-gray-500 mt-1">{action.description}</p>
                  <div className="mt-3 flex justify-between">
                    <button className="text-sm text-primary hover:text-primary/80">查看详情</button>
                    <button className="text-sm text-gray-500 hover:text-gray-700">设为标准</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* 上传自定义标准动作 */}
        <div className="mb-8">
          <h3 className="text-lg font-medium mb-4">上传自定义标准动作</h3>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <svg className="h-12 w-12 mx-auto text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <div className="mt-4">
              <h4 className="text-sm font-medium text-gray-700">上传教练标准视频</h4>
              <p className="text-sm text-gray-500 mt-1">支持 MP4、MOV 格式，最大 100MB</p>
              <div className="mt-6">
                <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary/80 focus-within:outline-none">
                  <span>选择文件</span>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    accept="video/mp4,video/quicktime"
                    className="sr-only"
                    onChange={handleVideoUpload}
                  />
                </label>
              </div>
            </div>
          </div>
          
          {/* 视频预览 */}
          {videoPreview && (
            <div className="mt-6 bg-white border rounded-lg overflow-hidden">
              <div className="aspect-video bg-gray-900">
                <video
                  ref={videoRef}
                  src={videoPreview}
                  className="w-full h-full object-cover"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                />
              </div>
              {/* 视频控制栏 */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex items-center space-x-4 mb-2">
                  <button
                    onClick={togglePlayPause}
                    className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary/20 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {isPlaying ? (
                        <>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </>
                      ) : (
                        <>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </>
                      )}
                    </svg>
                  </button>
                  <div className="text-sm">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </div>
                </div>
                {/* 进度条 */}
                <div 
                  className="w-full bg-gray-200 rounded-full h-2 cursor-pointer"
                  onClick={handleProgressClick}
                >
                  <div 
                    className="bg-primary h-2 rounded-full"
                    style={{ width: `${(currentTime / duration) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* 动作参数设置 */}
        <div>
          <h3 className="text-lg font-medium mb-4">动作参数设置</h3>
          <div className="space-y-6">
            {/* 手臂角度设置 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                手臂角度 (°)
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="90"
                  max="150"
                  value={standardMetrics.armAngle}
                  onChange={(e) => handleMetricChange('armAngle', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm font-medium w-16 text-center">{standardMetrics.armAngle}°</span>
              </div>
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  容忍阈值 (°)
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={thresholds.armAngle}
                    onChange={(e) => handleThresholdChange('armAngle', parseInt(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium w-16 text-center">±{thresholds.armAngle}°</span>
                </div>
              </div>
            </div>
            
            {/* 躯干倾斜度设置 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                躯干倾斜度 (°)
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="5"
                  max="30"
                  value={standardMetrics.torsoAngle}
                  onChange={(e) => handleMetricChange('torsoAngle', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm font-medium w-16 text-center">{standardMetrics.torsoAngle}°</span>
              </div>
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  容忍阈值 (°)
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={thresholds.torsoAngle}
                    onChange={(e) => handleThresholdChange('torsoAngle', parseInt(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium w-16 text-center">±{thresholds.torsoAngle}°</span>
                </div>
              </div>
            </div>
            
            {/* 划桨轨迹长度设置 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                划桨轨迹长度 (cm)
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="60"
                  max="120"
                  value={standardMetrics.paddleLength}
                  onChange={(e) => handleMetricChange('paddleLength', parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm font-medium w-16 text-center">{standardMetrics.paddleLength}cm</span>
              </div>
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  容忍阈值 (cm)
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="2"
                    max="10"
                    value={thresholds.paddleLength}
                    onChange={(e) => handleThresholdChange('paddleLength', parseInt(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium w-16 text-center">±{thresholds.paddleLength}cm</span>
                </div>
              </div>
            </div>
            
            {/* 动作节奏设置 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                动作节奏
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={standardMetrics.rhythm}
                  onChange={(e) => handleMetricChange('rhythm', parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm font-medium w-16 text-center">{standardMetrics.rhythm.toFixed(1)}</span>
              </div>
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  容忍阈值
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="0.05"
                    max="0.2"
                    step="0.05"
                    value={thresholds.rhythm}
                    onChange={(e) => handleThresholdChange('rhythm', parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium w-16 text-center">±{thresholds.rhythm.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            {/* 对称性设置 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                对称性
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0.8"
                  max="1.0"
                  step="0.01"
                  value={standardMetrics.symmetry}
                  onChange={(e) => handleMetricChange('symmetry', parseFloat(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm font-medium w-16 text-center">{standardMetrics.symmetry.toFixed(2)}</span>
              </div>
              <div className="mt-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  容忍阈值
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="0.01"
                    max="0.1"
                    step="0.01"
                    value={thresholds.symmetry}
                    onChange={(e) => handleThresholdChange('symmetry', parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-medium w-16 text-center">±{thresholds.symmetry.toFixed(2)}</span>
                </div>
              </div>
            </div>
            
            {/* 保存按钮 */}
            <div className="pt-4">
              <button className="w-full bg-primary hover:bg-primary/90 text-white font-medium py-2 px-4 rounded-md transition-colors">
                保存标准动作参数
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StandardAction