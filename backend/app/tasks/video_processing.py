import os
import cv2
import json
import logging
from celery import shared_task
from datetime import datetime

from app.services.analysis_service import AnalysisService
from app.core.config import settings

# 创建分析服务实例
analysis_service = AnalysisService()

logger = logging.getLogger(__name__)

@shared_task

def process_video_task(video_path, video_id):
    """处理视频文件，提取姿态并分析动作
    
    Args:
        video_path: 视频文件路径
        video_id: 视频ID
    """
    logger.info(f"开始处理视频: {video_path}")
    
    try:
        # 打开视频文件
        cap = cv2.VideoCapture(video_path)
        
        if not cap.isOpened():
            logger.error(f"无法打开视频文件: {video_path}")
            return
        
        # 获取视频信息
        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        
        logger.info(f"视频信息: FPS={fps}, 总帧数={total_frames}, 分辨率={width}x{height}")
        
        # 初始化分析结果
        analysis_result = {
            "video_id": video_id,
            "video_path": video_path,
            "fps": fps,
            "total_frames": total_frames,
            "resolution": f"{width}x{height}",
            "processed_frames": 0,
            "analysis_start_time": datetime.now().isoformat(),
            "frames": [],
            "metrics_summary": {
                "arm_angle": [],
                "torso_tilt": [],
                "stroke_length": [],
                "wrist_velocity": [],
                "elbow_position": []
            },
            "action_counts": {
                "entry": 0,
                "pull": 0,
                "exit": 0,
                "transition": 0
            }
        }
        
        # 处理视频帧
        frame_count = 0
        while cap.isOpened():
            ret, frame = cap.read()
            
            if not ret:
                break
            
            # 每5帧处理一次，提高处理速度
            if frame_count % 5 == 0:
                # 分析帧
                frame_result = analysis_service.analyze_frame(frame)
                
                if "error" not in frame_result:
                    # 保存帧分析结果
                    analysis_result["frames"].append({
                        "frame_index": frame_count,
                        "timestamp": frame_count / fps,
                        "action": frame_result.get("action", "unknown"),
                        "confidence": frame_result.get("confidence", 0),
                        "metrics": frame_result.get("metrics", {}),
                        "differences": frame_result.get("differences", {})
                    })
                    
                    # 更新指标汇总
                    metrics = frame_result.get("metrics", {})
                    for key, value in metrics.items():
                        if key in analysis_result["metrics_summary"]:
                            analysis_result["metrics_summary"][key].append(value)
                    
                    # 更新动作计数
                    action = frame_result.get("action", "transition")
                    if action in analysis_result["action_counts"]:
                        analysis_result["action_counts"][action] += 1
                    
                    analysis_result["processed_frames"] += 1
            
            frame_count += 1
            
            # 每处理100帧记录一次日志
            if frame_count % 100 == 0:
                logger.info(f"已处理 {frame_count}/{total_frames} 帧")
        
        # 计算平均指标
        for key, values in analysis_result["metrics_summary"].items():
            if values:
                analysis_result["metrics_summary"][f"{key}_avg"] = sum(values) / len(values)
        
        # 计算动作占比
        total_actions = sum(analysis_result["action_counts"].values())
        if total_actions > 0:
            for action, count in analysis_result["action_counts"].items():
                analysis_result["action_counts"][f"{action}_ratio"] = count / total_actions
        
        # 完成分析
        analysis_result["analysis_end_time"] = datetime.now().isoformat()
        analysis_result["status"] = "completed"
        
        # 保存分析结果
        result_path = os.path.join(settings.UPLOAD_DIR, f"{video_id}_analysis.json")
        with open(result_path, "w", encoding="utf-8") as f:
            json.dump(analysis_result, f, ensure_ascii=False, indent=2)
        
        logger.info(f"视频处理完成，结果保存至: {result_path}")
        
        # 释放资源
        cap.release()
        
        return analysis_result
        
    except Exception as e:
        logger.error(f"处理视频时出错: {str(e)}")
        
        # 保存错误结果
        error_result = {
            "video_id": video_id,
            "video_path": video_path,
            "status": "error",
            "error": str(e),
            "analysis_start_time": datetime.now().isoformat(),
            "analysis_end_time": datetime.now().isoformat()
        }
        
        result_path = os.path.join(settings.UPLOAD_DIR, f"{video_id}_analysis.json")
        with open(result_path, "w", encoding="utf-8") as f:
            json.dump(error_result, f, ensure_ascii=False, indent=2)
        
        # 释放资源
        if 'cap' in locals():
            cap.release()
        
        return error_result
