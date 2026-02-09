from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
import base64
import cv2
import numpy as np
import asyncio
import json
import logging
from typing import Dict, List, Optional

from app.core.config import settings
from app.core.database import get_db, init_db
from app.algorithms.pose_extractor import PoseExtractor
from app.algorithms.action_recognizer import ActionRecognizer
from app.algorithms.metrics_calculator import MetricsCalculator
from app.api.routes import api_router
from app.services.analysis_service import AnalysisService
from app.utils.websocket_manager import ConnectionManager

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("logs/app.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# 创建FastAPI应用实例
app = FastAPI(
    title="龙舟动作智能教练系统",
    description="基于FastAPI的高性能姿态提取、动作识别和差异分析服务",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册API路由
app.include_router(api_router, prefix="/api")

# 创建WebSocket连接管理器
manager = ConnectionManager()

# 创建算法实例
pose_extractor = PoseExtractor()
action_recognizer = ActionRecognizer()
metrics_calculator = MetricsCalculator()
analysis_service = AnalysisService()

# 健康检查端点
@app.get("/health")
async def health_check():
    """健康检查端点"""
    return {"status": "healthy", "message": "服务运行正常"}

# WebSocket实时分析端点
@app.websocket("/ws/analyze")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket实时分析端点"""
    await manager.connect(websocket)
    try:
        while True:
            # 接收客户端消息
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # 提取视频帧
            frame_data = message.get("frame")
            timestamp = message.get("timestamp")
            
            if not frame_data:
                await manager.send_personal_message(
                    {"error": "缺少frame数据"}, 
                    websocket
                )
                continue
            
            try:
                # 解码base64帧数据
                frame_bytes = base64.b64decode(frame_data)
                frame_array = np.frombuffer(frame_bytes, dtype=np.uint8)
                frame = cv2.imdecode(frame_array, cv2.IMREAD_COLOR)
                
                if frame is None:
                    await manager.send_personal_message(
                        {"error": "无效的帧数据"}, 
                        websocket
                    )
                    continue
                
                # 处理帧，提取姿态
                keypoints = pose_extractor.process_frame(frame)
                
                if not keypoints:
                    await manager.send_personal_message(
                        {"error": "无法识别姿态"}, 
                        websocket
                    )
                    continue
                
                # 计算指标
                metrics = metrics_calculator.calculate_metrics(keypoints)
                
                # 识别动作
                action_result = action_recognizer.detect_cycle(keypoints)
                
                # 与标准动作对比
                differences = metrics_calculator.compare_with_standard(metrics)
                
                # 构建响应
                response = {
                    "keypoints": keypoints,
                    "action": action_result["action"],
                    "confidence": action_result["confidence"],
                    "metrics": metrics,
                    "differences": differences,
                    "timestamp": timestamp
                }
                
                # 发送响应
                await manager.send_personal_message(response, websocket)
                
            except Exception as e:
                logger.error(f"处理帧时出错: {str(e)}")
                await manager.send_personal_message(
                    {"error": f"处理出错: {str(e)}"}, 
                    websocket
                )
                continue
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        logger.info("WebSocket连接断开")
    except Exception as e:
        logger.error(f"WebSocket错误: {str(e)}")
        manager.disconnect(websocket)

# 启动事件
@app.on_event("startup")
async def startup_event():
    """应用启动事件"""
    logger.info("应用启动中...")
    # 初始化数据库
    init_db()
    logger.info("数据库初始化完成")
    # 加载标准动作数据
    analysis_service.load_standard_actions()
    logger.info("标准动作数据加载完成")
    logger.info("应用启动完成")

# 关闭事件
@app.on_event("shutdown")
async def shutdown_event():
    """应用关闭事件"""
    logger.info("应用关闭中...")
    # 释放资源
    pose_extractor.close()
    logger.info("资源释放完成")
    logger.info("应用关闭完成")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
