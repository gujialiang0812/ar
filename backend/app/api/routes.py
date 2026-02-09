from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
import os
import uuid
import json
from typing import List, Dict, Any
from datetime import datetime

from app.core.database import get_db
from app.core.config import settings
from app.services.analysis_service import AnalysisService
from app.tasks.video_processing import process_video_task

# 创建路由器
api_router = APIRouter()

# 创建分析服务实例
analysis_service = AnalysisService()

# 视频上传端点
@api_router.post("/video/upload")
async def upload_video(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """上传视频文件进行分析
    
    Args:
        file: 视频文件
        db: 数据库会话
        
    Returns:
        上传结果
    """
    try:
        # 检查文件扩展名
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in settings.ALLOWED_VIDEO_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"不支持的文件格式，支持的格式: {', '.join(settings.ALLOWED_VIDEO_EXTENSIONS)}"
            )
        
        # 检查文件大小
        file_size = 0
        contents = await file.read()
        file_size = len(contents)
        
        if file_size > settings.MAX_UPLOAD_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"文件大小超过限制，最大允许: {settings.MAX_UPLOAD_SIZE // (1024 * 1024)}MB"
            )
        
        # 生成唯一文件名
        unique_id = str(uuid.uuid4())
        filename = f"{unique_id}{file_ext}"
        filepath = os.path.join(settings.UPLOAD_DIR, filename)
        
        # 保存文件
        with open(filepath, "wb") as f:
            f.write(contents)
        
        # 启动异步任务处理视频
        task = process_video_task.delay(filepath, unique_id)
        
        # 构建响应
        response = {
            "task_id": task.id,
            "video_id": unique_id,
            "filename": file.filename,
            "message": "视频上传成功，正在处理中"
        }
        
        return JSONResponse(status_code=status.HTTP_202_ACCEPTED, content=response)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"上传视频时出错: {str(e)}"
        )

# 获取分析结果端点
@api_router.get("/analysis/{video_id}")
async def get_analysis_result(
    video_id: str,
    db: Session = Depends(get_db)
):
    """获取视频分析结果
    
    Args:
        video_id: 视频ID
        db: 数据库会话
        
    Returns:
        分析结果
    """
    try:
        # 检查分析结果文件是否存在
        result_path = os.path.join(settings.UPLOAD_DIR, f"{video_id}_analysis.json")
        
        if not os.path.exists(result_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="分析结果不存在或正在处理中"
            )
        
        # 读取分析结果
        with open(result_path, "r", encoding="utf-8") as f:
            result = json.load(f)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取分析结果时出错: {str(e)}"
        )

# 上传标准动作视频端点
@api_router.post("/standard")
async def upload_standard_action(
    file: UploadFile = File(...),
    name: str = "",
    description: str = "",
    db: Session = Depends(get_db)
):
    """上传标准动作视频
    
    Args:
        file: 视频文件
        name: 标准动作名称
        description: 标准动作描述
        db: 数据库会话
        
    Returns:
        上传结果
    """
    try:
        # 检查文件扩展名
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in settings.ALLOWED_VIDEO_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"不支持的文件格式，支持的格式: {', '.join(settings.ALLOWED_VIDEO_EXTENSIONS)}"
            )
        
        # 生成唯一文件名
        unique_id = str(uuid.uuid4())
        filename = f"standard_{unique_id}{file_ext}"
        filepath = os.path.join(settings.UPLOAD_DIR, filename)
        
        # 保存文件
        contents = await file.read()
        with open(filepath, "wb") as f:
            f.write(contents)
        
        # 这里应该启动一个任务来处理标准动作视频，提取标准指标
        # 为了简化，这里使用默认指标
        default_metrics = {
            "arm_angle": 120.0,
            "torso_tilt": 15.0,
            "stroke_length": 1.0,
            "wrist_velocity": 0.5,
            "elbow_position": 0.3
        }
        
        # 添加标准动作
        action_id = analysis_service.add_standard_action(
            name=name or f"标准动作_{unique_id}",
            description=description or "从视频中提取的标准动作",
            metrics=default_metrics
        )
        
        # 构建响应
        response = {
            "action_id": action_id,
            "name": name or f"标准动作_{unique_id}",
            "message": "标准动作视频上传成功"
        }
        
        return JSONResponse(status_code=status.HTTP_201_CREATED, content=response)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"上传标准动作视频时出错: {str(e)}"
        )

# 获取标准动作列表端点
@api_router.get("/standard/list")
async def get_standard_actions():
    """获取标准动作列表
    
    Returns:
        标准动作列表
    """
    try:
        # 加载标准动作
        analysis_service.load_standard_actions()
        
        # 构建响应
        actions = []
        for action_id, action_data in analysis_service.standard_actions.items():
            actions.append({
                "id": action_id,
                "name": action_data["name"],
                "description": action_data["description"],
                "created_at": action_data["created_at"]
            })
        
        return {
            "actions": actions,
            "total": len(actions)
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"获取标准动作列表时出错: {str(e)}"
        )

# 健康检查端点
@api_router.get("/health")
async def health_check():
    """API健康检查端点"""
    return {
        "status": "healthy",
        "service": "龙舟动作智能教练系统API",
        "timestamp": datetime.now().isoformat()
    }
